import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { getUserById, loginUser, registerUser } from "./auth.service.js";
import { z } from "zod";
import { loginSchema, registerSchema } from "./auth.schemas.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { env } from "../../config/env.js";
import { createRateLimit } from "../../middlewares/rate-limit.middleware.js";

export const authRouter = express.Router({});
const authRateLimit = createRateLimit({
  windowMs: env.authRateLimitWindowMs,
  maxRequests: env.authRateLimitMaxRequests,
  keyPrefix: "auth",
  message: "Muitas tentativas. Tente novamente em alguns instantes.",
});

const authCookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite:
    (env.cookieSameSite as "lax" | "strict" | "none" | undefined) ??
    (env.nodeEnv === "production" ? "none" : "lax"),
  path: "/",
};

authRouter.get("/auth/me", authMiddleware, async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Não autenticado." });
      return;
    }

    const user = await getUserById(req.user.userId);

    res.json({
      user,
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/auth/logout", (req: Request, res: Response) => {
  res.clearCookie("token", authCookieOptions);

  res.json({
    message: "Logout realizado com sucesso!",
  });
});

authRouter.post(
  "/auth/login",
  authRateLimit,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = loginSchema.parse(req.body);

      const result = await loginUser(validatedData);

      res.cookie("token", result.token, {
        ...authCookieOptions,
        maxAge: 24 * 60 * 60 * 1000,
      });

      res.status(200).json({
        message: "Login realizado com sucesso!",
        user: result.user,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error });
      }

      next(error);
    }
  },
);

authRouter.post(
  "/auth/register",
  authRateLimit,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      const result = await registerUser(validatedData);

      res.cookie("token", result.token, {
        ...authCookieOptions,
        maxAge: 24 * 60 * 60 * 1000,
      });

      res.status(201).json({
        message: "Usuário registrado com sucesso!",
        user: result.user,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error });
      }

      next(error);
    }
  },
);
