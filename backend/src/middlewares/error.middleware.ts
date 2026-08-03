import type { ErrorRequestHandler } from "express";
import multer from "multer";
import { AppError } from "../global/errors.js";

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    const isFileTooLarge = error.code === "LIMIT_FILE_SIZE";

    return res.status(isFileTooLarge ? 413 : 400).json({
      message: isFileTooLarge
        ? "A imagem deve ter no máximo 10MB."
        : "Upload inválido.",
      code: error.code,
    });
  }

  if (error instanceof Error && error.message === "Formato de imagem não suportado") {
    return res.status(400).json({
      message: error.message,
      code: "UNSUPPORTED_IMAGE_FORMAT",
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      message: error.message,
      code: error.code,
    });
  }

  console.error(error);

  return res.status(500).json({
    message: "Erro interno do servidor.",
    code: "INTERNAL_ERROR",
  });
};
