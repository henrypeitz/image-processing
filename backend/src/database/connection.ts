import mongoose from "mongoose";
import { env } from "../config/env.js";
import { User } from "../../src/modules/user/user.model.js";
import argon2 from "argon2";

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

export async function seedDatabase() {

  const user = await User.findOne({ email: "test@gmail.com" });

  if(!user) {
    const hash = await argon2.hash("12345678");

    const user = await User.create({
      full_name: `Test User`,
      username: "test",
      email: "test@gmail.com",
      passwordHash: hash,
    });

    console.log("Usuário cadastrado com sucesso:", user);

  }

}
