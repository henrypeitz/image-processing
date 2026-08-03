import sharp, { type Sharp } from "sharp";
import { randomUUID } from "node:crypto";
import { supabase } from "../../database/supabase.connect.js";
import { env } from "../../config/env.js";
import { ImageHistory } from "./image-history.model.js";

import type { ImageOperation } from "../../global/types.js";

const bucket = env.supabaseBucket;
const signedUrlExpiresIn = 60 * 60;

interface UploadImageInput {
  buffer: Buffer;
  mimetype: string;
  extension: string;
  userId: string;
  folder: "originals" | "outputs";
}

type StoredImage = {
  bucket: string;
  path: string;
  mimetype: string;
};

type UploadedImage = StoredImage & {
  signedUrl: string;
};

type SaveImageHistoryInput = {
  userId: string;
  fileName: string;
  operations: ImageOperation[];
  originalImage: UploadedImage;
  outputImage: UploadedImage;
};

type ImageHistoryItem = {
  _id: unknown;
  originalImage: StoredImage;
  outputImage: StoredImage;
};

function toStoredImage(image: UploadedImage): StoredImage {
  return {
    bucket: image.bucket,
    path: image.path,
    mimetype: image.mimetype,
  };
}

async function createSignedImageUrl(image: StoredImage) {
  const { data, error } = await supabase.storage
    .from(image.bucket)
    .createSignedUrl(image.path, signedUrlExpiresIn);

  if (error) {
    throw new Error(`Erro ao criar URL da imagem: ${error.message}`);
  }

  return data.signedUrl;
}

async function withSignedUrl(image: StoredImage): Promise<UploadedImage> {
  return {
    ...image,
    signedUrl: await createSignedImageUrl(image),
  };
}

async function deleteStoredImages(images: StoredImage[]) {
  const pathsByBucket = new Map<string, Set<string>>();

  for (const image of images) {
    const paths = pathsByBucket.get(image.bucket) ?? new Set<string>();

    paths.add(image.path);
    pathsByBucket.set(image.bucket, paths);
  }

  for (const [bucketName, paths] of pathsByBucket) {
    const { error } = await supabase.storage
      .from(bucketName)
      .remove([...paths]);

    if (error) {
      throw new Error(`Erro ao apagar imagens: ${error.message}`);
    }
  }
}

async function deleteHistoryItems(history: ImageHistoryItem[]) {
  if (history.length === 0) return 0;

  await deleteStoredImages(
    history.flatMap((item) => [item.originalImage, item.outputImage]),
  );

  const ids = history.map((item) => item._id);
  const result = await ImageHistory.deleteMany({ _id: { $in: ids } });

  return result.deletedCount;
}

export async function editImage(
  input: string | Buffer,
  operations: ImageOperation[],
) {
  let pipeline: Sharp = sharp(input);

  for (const operation of operations) {
    switch (operation.type) {
      case "resize":
        pipeline = pipeline.resize({
          width: operation.width,
          height: operation.height,
          fit: "cover",
        });
        break;

      case "rotate":
        pipeline = pipeline.rotate(operation.angle);
        break;

      case "blur":
        pipeline = pipeline.blur(operation.sigma);
        break;

      case "grayscale":
        pipeline = pipeline.grayscale();
        break;

      case "flip":
        pipeline = pipeline.flip();
        break;

      case "flop":
        pipeline = pipeline.flop();
        break;

      case "tint":
        pipeline = pipeline.tint({
          r: operation.r,
          g: operation.g,
          b: operation.b,
        });
        break;

      case "compress": {
        const quality = Math.max(1, Math.min(100, operation.quality));

        if (
          operation.mimetype === "image/jpeg" ||
          operation.mimetype === "image/jpg"
        ) {
          pipeline = pipeline.jpeg({ quality });
        } else if (operation.mimetype === "image/png") {
          const compressionLevel = Math.round((quality / 100) * 9);
          pipeline = pipeline.png({ compressionLevel });
        } else {
          pipeline = pipeline.webp({ quality });
        }
        break;
      }

      case "change_format": {
        if (!operation.new_mimetype) {
          break;
        }

        if (
          operation.new_mimetype === "image/jpeg" ||
          operation.new_mimetype === "image/jpg"
        ) {
          pipeline = pipeline.jpeg();
        } else if (operation.new_mimetype === "image/png") {
          pipeline = pipeline.png();
        } else if (operation.new_mimetype === "image/webp") {
          pipeline = pipeline.webp();
        }
        break;
      }
    }
  }

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
  return { buffer: data, info };
}

export async function uploadImage({
  buffer,
  mimetype,
  extension,
  userId,
  folder,
}: UploadImageInput) {
  if (!bucket) {
    throw new Error("O bucket não está configurado.");
  }

  const fileName = `${randomUUID()}.${extension}`;
  const filePath = `${userId}/${folder}/${fileName}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, buffer, {
      contentType: mimetype,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(`Erro ao enviar imagem: ${error.message}`);
  }

  const { data: signedUrlData, error: signedUrlError } = await supabase.storage
    .from(bucket)
    .createSignedUrl(data.path, signedUrlExpiresIn);

  if (signedUrlError) {
    throw new Error(`Erro ao criar URL da imagem: ${signedUrlError.message}`);
  }

  return {
    bucket,
    path: data.path,
    mimetype,
    signedUrl: signedUrlData.signedUrl,
  };
}

export async function saveImageHistory({
  userId,
  fileName,
  operations,
  originalImage,
  outputImage,
}: SaveImageHistoryInput) {
  await ImageHistory.create({
    userId,
    fileName,
    operations,
    originalImage: toStoredImage(originalImage),
    outputImage: toStoredImage(outputImage),
  });
}

export async function listImageHistory(userId: string) {
  const history = await ImageHistory.find({ userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return Promise.all(
    history.map(async (item) => ({
      id: String(item._id),
      fileName: item.fileName,
      createdAt: item.createdAt.toISOString(),
      operations: item.operations as ImageOperation[],
      originalImage: await withSignedUrl(item.originalImage),
      outputImage: await withSignedUrl(item.outputImage),
    })),
  );
}

export async function clearImageHistory(userId: string) {
  const history = await ImageHistory.find({ userId }).lean();

  return deleteHistoryItems(history);
}

export async function deleteExpiredImageHistory() {
  if (
    env.imageHistoryRetentionHours <= 0 ||
    env.imageHistoryCleanupIntervalMs <= 0
  ) {
    return 0;
  }

  const cutoffDate = new Date(
    Date.now() - env.imageHistoryRetentionHours * 60 * 60 * 1000,
  );
  const history = await ImageHistory.find({
    createdAt: { $lt: cutoffDate },
  }).lean();

  return deleteHistoryItems(history);
}

export function startImageHistoryCleanup() {
  if (
    env.imageHistoryRetentionHours <= 0 ||
    env.imageHistoryCleanupIntervalMs <= 0
  ) {
    return;
  }

  const runCleanup = async () => {
    try {
      const deletedCount = await deleteExpiredImageHistory();

      if (deletedCount > 0) {
        console.log(`${deletedCount} histórico(s) de imagem removido(s).`);
      }
    } catch (error) {
      console.error("Erro ao limpar histórico de imagens:", error);
    }
  };

  setTimeout(() => {
    void runCleanup();
  }, 30 * 1000).unref();

  setInterval(() => {
    void runCleanup();
  }, env.imageHistoryCleanupIntervalMs).unref();
}
