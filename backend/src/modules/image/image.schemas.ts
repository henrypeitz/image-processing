import { z } from "zod";

const mimeTypeSchema = z.enum(["image/png", "image/jpeg", "image/webp"]);

export const imageOperationSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("resize"),
    width: z.number().int().min(1).max(8000),
    height: z.number().int().min(1).max(8000).optional(),
  }),
  z.object({
    type: z.literal("rotate"),
    angle: z.number().min(-360).max(360),
  }),
  z.object({
    type: z.literal("blur"),
    sigma: z.number().min(0.3).max(100),
  }),
  z.object({
    type: z.literal("grayscale"),
  }),
  z.object({
    type: z.literal("flip"),
  }),
  z.object({
    type: z.literal("flop"),
  }),
  z.object({
    type: z.literal("tint"),
    r: z.number().int().min(0).max(255),
    g: z.number().int().min(0).max(255),
    b: z.number().int().min(0).max(255),
  }),
  z.object({
    type: z.literal("compress"),
    mimetype: mimeTypeSchema,
    quality: z.number().int().min(1).max(100),
  }),
  z.object({
    type: z.literal("change_format"),
    original_mimetype: mimeTypeSchema,
    new_mimetype: mimeTypeSchema.nullable(),
  }),
]);

export const imageOperationsSchema = z.array(imageOperationSchema).max(20);
