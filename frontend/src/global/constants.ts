import type { MimeType } from "./types";
export const USER_KEY = "logged_user";

export const defaultResize = {
  enabled: false,
  width: 800,
  height: "",
};
export const defaultRotate = {
  enabled: false,
  angle: 0,
};

export const defaultEffects = {
  blur: false,
  sigma: 1,
  grayscale: false,
  flip: false,
  flop: false,
};

export const defaultTint = {
  enabled: false,
  r: 255,
  g: 255,
  b: 255,
};

export const defaultCompress = {
  enabled: false,
  mimetype: "image/jpeg" as MimeType,
  quality: 80,
};

export const defaultMimeType: MimeType = "image/png";

export const formatOptions: MimeType[] = [
  "image/png",
  "image/jpeg",
  "image/webp",
];
