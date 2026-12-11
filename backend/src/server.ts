import cors from "cors";
import "dotenv/config";
import express, { type Request, type Response } from "express";
import { router } from "./routes.js";
import { connectDatabase, seedDatabase } from "./database/connection.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { startImageHistoryCleanup } from "./modules/image/image.service.js";

export const app = express();

if (env.nodeEnv === "production") {
  app.set("trust proxy", 1);
}

const defaultAllowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
];
const allowedOrigins =
  env.corsOrigins
    ?.split(",")
    .map((origin) => origin.trim())
    .map((origin) => origin.replace(/\/$/, ""))
    .filter(Boolean) ?? defaultAllowedOrigins;

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(cookieParser());

app.use(express.json());
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});
app.use(router);
app.use(errorMiddleware);

app.listen(env.port, "0.0.0.0", () => {
  console.log(`Servidor rodando na porta ${env.port}`);
});

void connectDatabase().then(() => {
  startImageHistoryCleanup();
});

seedDatabase();
