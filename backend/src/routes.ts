import express from "express";
import { authRouter } from "./modules/auth/auth.routes.js";
import { imageRouter } from "./modules/image/image.routes.js";

export const router = express.Router({});

router.use("/api", authRouter);
router.use("/api", imageRouter);
