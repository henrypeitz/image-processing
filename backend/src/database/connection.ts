import mongoose from "mongoose";
import { env } from "../config/env.js";

export async function connectDatabase() {
  const uri = env.mongoUri;

  if (!uri) {
    throw new Error("MONGO_URI não foi definida no arquivo .env");
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: env.mongoServerSelectionTimeoutMs,
    });
    console.log("MongoDB conectado com sucesso");
  } catch (error) {
    console.error("Erro ao conectar no MongoDB:", error);
    process.exit(1);
  }
}
