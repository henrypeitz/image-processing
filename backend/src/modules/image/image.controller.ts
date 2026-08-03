import path from "node:path";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import type { ImageOperation } from "../../global/types.js";
import { ValidationError } from "../../global/errors.js";
import {
  clearImageHistory,
  editImage,
  listImageHistory,
  saveImageHistory,
  uploadImage,
} from "./image.service.js";
import { imageOperationsSchema } from "./image.schemas.js";

function parseOperations(value: unknown): ImageOperation[] {
  let parsed: unknown;

  if (Array.isArray(value)) {
    parsed = value;
  } else if (typeof value !== "string" || !value.trim()) {
    return [];
  } else {
    parsed = JSON.parse(value) as unknown;
  }

  return imageOperationsSchema.parse(parsed) as ImageOperation[];
}

function formatToMimeType(format: string) {
  if (format === "jpg" || format === "jpeg") {
    return "image/jpeg";
  }

  return `image/${format}`;
}

export async function imageController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.file) {
      res.status(400).json({
        message: "Nenhuma imagem foi enviada",
      });

      return;
    }

    if (!req.user) {
      res.status(401).json({
        message: "Não autenticado.",
      });

      return;
    }

    const userId = req.user.userId;
    const operations = parseOperations(req.body.operations);
    const extension =
      path.extname(req.file.originalname).replace(".", "") || "png";

    const originalImage = await uploadImage({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      extension,
      userId,
      folder: "originals",
    });

    const { buffer, info } = await editImage(req.file.buffer, operations);
    const outputImage = await uploadImage({
      buffer,
      mimetype: formatToMimeType(info.format),
      extension: info.format,
      userId,
      folder: "outputs",
    });

    await saveImageHistory({
      userId,
      fileName: req.file.originalname,
      operations,
      originalImage,
      outputImage,
    });

    res.status(201).json({
      message: "Imagem processada com sucesso",
      originalImage,
      outputImage,
    });
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof z.ZodError) {
      next(new ValidationError("Operações de imagem inválidas.", "operations"));
      return;
    }

    next(error);
  }
}

export async function imageHistoryController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      res.status(401).json({
        message: "Não autenticado.",
      });

      return;
    }

    const history = await listImageHistory(req.user.userId);

    res.status(200).json({
      history,
    });
  } catch (error) {
    next(error);
  }
}

export async function clearImageHistoryController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      res.status(401).json({
        message: "Não autenticado.",
      });

      return;
    }

    await clearImageHistory(req.user.userId);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
