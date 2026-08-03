import express from "express";
import { env } from "../../config/env.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { createRateLimit } from "../../middlewares/rate-limit.middleware.js";
import { upload } from "../../middlewares/upload.middleware.js";
import {
  clearImageHistoryController,
  imageController,
  imageHistoryController,
} from "./image.controller.js";

export const imageRouter = express.Router({});
const imageEditRateLimit = createRateLimit({
  windowMs: env.imageEditRateLimitWindowMs,
  maxRequests: env.imageEditRateLimitMaxRequests,
  keyPrefix: "image-edit",
  message: "Muitas edições em pouco tempo. Tente novamente em instantes.",
});

imageRouter.post(
  "/image/edit",
  imageEditRateLimit,
  authMiddleware,
  upload.single("image"),
  imageController,
);

imageRouter.get("/image/history", authMiddleware, imageHistoryController);

imageRouter.delete(
  "/image/history",
  authMiddleware,
  clearImageHistoryController,
);
