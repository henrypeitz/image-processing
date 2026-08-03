import type { ChangeEvent, Dispatch, RefObject, SetStateAction } from "react";
import type { ImageOperation, MimeType, ToolbarPanel } from "../../../global/types";

export type HeaderApplyStatus = "idle" | "processing" | "success" | "error";

export type ResizeSettings = {
  enabled: boolean;
  width: number;
  height: string;
};

export type RotateSettings = {
  enabled: boolean;
  angle: number;
};

export type EffectsSettings = {
  blur: boolean;
  sigma: number;
  grayscale: boolean;
  flip: boolean;
  flop: boolean;
};

export type TintSettings = {
  enabled: boolean;
  r: number;
  g: number;
  b: number;
};

export type CompressSettings = {
  enabled: boolean;
  mimetype: MimeType;
  quality: number;
};

export type FormatSettings = {
  original_mimetype: MimeType;
  new_mimetype: MimeType | null;
};

export type HeaderProps = {
  onImageSelected: (file: File) => void;
  onApplyChanges: (operations: ImageOperation[]) => Promise<void> | void;
  onSaveImage: () => Promise<void> | void;
  canSave: boolean;
  applyStatus: HeaderApplyStatus;
};

export type HeaderActionsProps = {
  canApply: boolean;
  canSave: boolean;
  isApplying: boolean;
  onApply: () => Promise<void> | void;
  onSave: () => Promise<void> | void;
};

export type HeaderToolbarProps = {
  isToolbarVisible: boolean;
  activePanel: ToolbarPanel | null;
  activeStates: Record<ToolbarPanel, boolean>;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onTogglePanel: (panel: ToolbarPanel) => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

export type HeaderToolPanelsProps = {
  activePanel: ToolbarPanel | null;
  resize: ResizeSettings;
  setResize: Dispatch<SetStateAction<ResizeSettings>>;
  rotate: RotateSettings;
  setRotate: Dispatch<SetStateAction<RotateSettings>>;
  effects: EffectsSettings;
  setEffects: Dispatch<SetStateAction<EffectsSettings>>;
  tint: TintSettings;
  setTint: Dispatch<SetStateAction<TintSettings>>;
  compress: CompressSettings;
  setCompress: Dispatch<SetStateAction<CompressSettings>>;
  format: FormatSettings;
  setFormat: Dispatch<SetStateAction<FormatSettings>>;
};

export type UserMenuProps = {
  isVisible: boolean;
  username: string | null;
  onToggle: () => void;
};
