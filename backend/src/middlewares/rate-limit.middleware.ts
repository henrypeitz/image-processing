import type { RequestHandler } from "express";

type RateLimitOptions = {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
  message: string;
};

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, RateLimitBucket>();

function getClientKey(keyPrefix: string, ip: string | undefined) {
  return `${keyPrefix}:${ip ?? "unknown"}`;
}

function cleanupExpiredBuckets(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

export function createRateLimit({
  windowMs,
  maxRequests,
  keyPrefix,
  message,
}: RateLimitOptions): RequestHandler {
  return (req, res, next) => {
    const now = Date.now();
    const key = getClientKey(keyPrefix, req.ip);
    const currentBucket = buckets.get(key);
    const bucket =
      currentBucket && currentBucket.resetAt > now
        ? currentBucket
        : {
            count: 0,
            resetAt: now + windowMs,
          };

    bucket.count += 1;
    buckets.set(key, bucket);

    if (buckets.size > 1000) {
      cleanupExpiredBuckets(now);
    }

    const remainingRequests = Math.max(0, maxRequests - bucket.count);

    res.setHeader("RateLimit-Limit", String(maxRequests));
    res.setHeader("RateLimit-Remaining", String(remainingRequests));
    res.setHeader(
      "RateLimit-Reset",
      String(Math.ceil(bucket.resetAt / 1000)),
    );

    if (bucket.count > maxRequests) {
      res.status(429).json({
        message,
        code: "RATE_LIMITED",
      });
      return;
    }

    next();
  };
}
