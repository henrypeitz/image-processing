import type { ImageOperation } from "../global/types";
import { api } from "./api";
import type { UploadedImage } from "./image.service";

export type UploadHistoryItem = {
  id: string;
  fileName: string;
  createdAt: string;
  operations: ImageOperation[];
  originalImage: UploadedImage;
  outputImage: UploadedImage;
};

type UploadHistoryResponse = {
  history: UploadHistoryItem[];
};

export async function getUploadHistory() {
  const res = await api.get<UploadHistoryResponse>("/image/history");

  return res.data.history;
}

export async function clearUploadHistory() {
  await api.delete("/image/history");
}
