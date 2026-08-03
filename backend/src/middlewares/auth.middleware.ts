import type { NextFunction, Request, Response } from "express";
import type { AuthTokenPayload } from "../global/types.js";

import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

function isAuthTokenPayload(payload: unknown): payload is AuthTokenPayload {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "userId" in payload &&
    "email" in payload &&
    "username" in payload &&
    typeof payload.userId === "string" &&
    typeof payload.email === "string" &&
    typeof payload.username === "string"
  );
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Não autenticado." });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret!) as unknown;

    if (!isAuthTokenPayload(payload)) {
      return res.status(401).json({ message: "Token inválido." });
    }

    req.user = payload;

    next();
  } catch {
    return res.status(401).json({ message: "Token inválido." });
  }
}
