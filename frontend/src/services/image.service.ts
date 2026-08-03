import type { ImageOperation } from "../global/types";
import { api } from "./api";

export type UploadedImage = {
  bucket: string;
  path: string;
  mimetype: string;
  signedUrl: string;
};

export type EditImageResponse = {
  message: string;
  originalImage: UploadedImage;
  outputImage: UploadedImage;
};

export async function uploadImage(file: File, operations: ImageOperation[]) {
  const formData = new FormData();

  formData.append("image", file);
  formData.append("operations", JSON.stringify(operations));

  const res = await api.post<EditImageResponse>("/image/edit", formData);

  return res.data;
}
