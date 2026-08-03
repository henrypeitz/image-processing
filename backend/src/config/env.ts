import dotenv from "dotenv";

dotenv.config();

const requiredEnvVars = [
  "MONGODB_URI",
  "JWT_SECRET",
  "JWT_EXPIRES_IN",
  "NODE_ENV",
  "SUPABASE_BUCKET",
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Variável de ambiente obrigatória ausente: ${envVar}`);
  }
}

if (process.env.NODE_ENV === "production" && !process.env.CORS_ORIGINS) {
  throw new Error("CORS_ORIGINS deve ser definida em produção.");
}

const cookieSameSite = process.env.COOKIE_SAME_SITE;

if (
  cookieSameSite &&
  !["lax", "strict", "none"].includes(cookieSameSite)
) {
  throw new Error("COOKIE_SAME_SITE deve ser lax, strict ou none.");
}

function numberEnv(name: string, defaultValue: number) {
  const value = process.env[name];

  if (!value) return defaultValue;

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`${name} deve ser um número positivo.`);
  }

  return parsed;
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN,
  nodeEnv: process.env.NODE_ENV,
  corsOrigins: process.env.CORS_ORIGINS,
  cookieSameSite,
  supabaseBucket: process.env.SUPABASE_BUCKET,
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  registerInviteCode: process.env.REGISTER_INVITE_CODE,
  imageEditRateLimitWindowMs: numberEnv(
    "IMAGE_EDIT_RATE_LIMIT_WINDOW_MS",
    60 * 1000,
  ),
  imageEditRateLimitMaxRequests: numberEnv(
    "IMAGE_EDIT_RATE_LIMIT_MAX_REQUESTS",
    6,
  ),
  authRateLimitWindowMs: numberEnv("AUTH_RATE_LIMIT_WINDOW_MS", 60 * 1000),
  authRateLimitMaxRequests: numberEnv("AUTH_RATE_LIMIT_MAX_REQUESTS", 20),
  mongoServerSelectionTimeoutMs: numberEnv(
    "MONGO_SERVER_SELECTION_TIMEOUT_MS",
    10000,
  ),
  imageHistoryRetentionHours: numberEnv("IMAGE_HISTORY_RETENTION_HOURS", 24),
  imageHistoryCleanupIntervalMs: numberEnv(
    "IMAGE_HISTORY_CLEANUP_INTERVAL_MS",
    60 * 60 * 1000,
  ),
};
