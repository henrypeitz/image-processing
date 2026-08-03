import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

import type { ChangeEvent } from "react";
import type { ImageOperation, MimeType, ToolbarPanel } from "../../global/types";
import type { HeaderProps } from "./header/types";

import {
  defaultCompress,
  defaultEffects,
  defaultMimeType,
  defaultResize,
  defaultRotate,
  defaultTint,
  formatOptions,
} from "../../global/constants";
import { useAuth } from "../../hooks/useAuth";
import { HeaderActions } from "./header/HeaderActions";
import { HeaderToolbar } from "./header/HeaderToolbar";
import { HeaderToolPanels } from "./header/HeaderToolPanels";
import { UserMenu } from "./header/UserMenu";

function getImageMimeType(file: File): MimeType {
  if (formatOptions.includes(file.type as MimeType)) {
    return file.type as MimeType;
  }

  return defaultMimeType;
}

function getUsername(user: string | null) {
  if (!user) return null;

  try {
    const parsedUser = JSON.parse(user) as { name?: string };
    return parsedUser.name ?? null;
  } catch {
    return null;
  }
}

export function Header({
  onImageSelected,
  onApplyChanges,
  onSaveImage,
  canSave,
  applyStatus,
}: HeaderProps) {
  const [isToolbarVisible, setToolbarVisibility] = useState(true);
  const [isMenuVisible, setMenuVisibility] = useState(false);
  const [activePanel, setActivePanel] = useState<ToolbarPanel | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const [resize, setResize] = useState(defaultResize);
  const [rotate, setRotate] = useState(defaultRotate);
  const [effects, setEffects] = useState(defaultEffects);
  const [tint, setTint] = useState(defaultTint);
  const [compress, setCompress] = useState(defaultCompress);
  const [format, setFormat] = useState<{
    original_mimetype: MimeType;
    new_mimetype: MimeType | null;
  }>({
    original_mimetype: defaultMimeType,
    new_mimetype: null,
  });

  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const username = getUsername(user);

  const operations = useMemo<ImageOperation[]>(() => {
    const nextOperations: ImageOperation[] = [];

    if (resize.enabled) {
      nextOperations.push({
        type: "resize",
        width: resize.width,
        ...(resize.height ? { height: Number(resize.height) } : {}),
      });
    }

    if (rotate.enabled && rotate.angle !== 0) {
      nextOperations.push({ type: "rotate", angle: rotate.angle });
    }

    if (effects.blur) {
      nextOperations.push({ type: "blur", sigma: effects.sigma });
    }

    if (effects.grayscale) {
      nextOperations.push({ type: "grayscale" });
    }

    if (effects.flip) {
      nextOperations.push({ type: "flip" });
    }

    if (effects.flop) {
      nextOperations.push({ type: "flop" });
    }

    if (tint.enabled) {
      nextOperations.push({
        type: "tint",
        r: tint.r,
        g: tint.g,
        b: tint.b,
      });
    }

    if (compress.enabled) {
      nextOperations.push({
        type: "compress",
        mimetype: compress.mimetype,
        quality: compress.quality,
      });
    }

    nextOperations.push({
      type: "change_format",
      original_mimetype: format.original_mimetype,
      new_mimetype: format.new_mimetype,
    });

    return nextOperations;
  }, [compress, effects, format, resize, rotate, tint]);

  const hasResizeChanged = resize.enabled;
  const hasRotateChanged = rotate.enabled && rotate.angle !== 0;
  const hasEffectsChanged =
    effects.blur || effects.grayscale || effects.flip || effects.flop;
  const hasTintChanged =
    tint.enabled &&
    (tint.r !== defaultTint.r ||
      tint.g !== defaultTint.g ||
      tint.b !== defaultTint.b);
  const hasCompressChanged = compress.enabled;
  const hasFormatChanged = format.new_mimetype !== null;
  const hasChanges =
    hasResizeChanged ||
    hasRotateChanged ||
    hasEffectsChanged ||
    hasTintChanged ||
    hasCompressChanged ||
    hasFormatChanged;

  const activeStates: Record<ToolbarPanel, boolean> = {
    resize: hasResizeChanged,
    rotate: hasRotateChanged,
    effects: hasEffectsChanged,
    tint: hasTintChanged,
    compress: hasCompressChanged,
    format: hasFormatChanged,
  };

  function handleToolbarVisibility() {
    setToolbarVisibility((previousValue) => !previousValue);
  }

  function handleMenuVisibility() {
    setMenuVisibility((previousValue) => !previousValue);
  }

  function handlePanelVisibility(panel: ToolbarPanel) {
    setActivePanel((previousPanel) => (previousPanel === panel ? null : panel));
  }

  const handleImage = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;

      const originalMimeType = getImageMimeType(file);

      setSelectedFileName(file.name);
      setFormat((previousFormat) => ({
        ...previousFormat,
        original_mimetype: originalMimeType,
      }));
      onImageSelected(file);
    },
    [onImageSelected],
  );

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    handleImage(file);

    event.target.value = "";
  }

  async function handleApplyChanges() {
    await onApplyChanges(operations);
  }

  useEffect(() => {
    function handlePaste(event: ClipboardEvent) {
      const items = Array.from(event.clipboardData?.items ?? []);
      const imageItem = items.find((item) => item.type.startsWith("image/"));
      const file = imageItem?.getAsFile();

      if (file) handleImage(file);
    }

    window.addEventListener("paste", handlePaste);

    return () => window.removeEventListener("paste", handlePaste);
  }, [handleImage]);

  return (
    <>
      <header className="grid min-h-16 w-full grid-cols-[auto_auto] items-center justify-between gap-3 px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-4 sm:px-6">
        <button
          type="button"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--heading)] transition-transform duration-200 hover:scale-105"
          onClick={handleToolbarVisibility}
          aria-label="Mostrar ou esconder toolbar"
        >
          <ChevronDown
            className={`${
              isToolbarVisible
                ? "animate-chevron-open"
                : "animate-chevron-closed"
            }`}
          />
        </button>

        <div className="relative order-3 col-span-2 flex min-w-0 justify-center sm:order-none sm:col-span-1">
          <HeaderToolbar
            isToolbarVisible={isToolbarVisible}
            activePanel={isToolbarVisible ? activePanel : null}
            activeStates={activeStates}
            fileInputRef={fileInputRef}
            onTogglePanel={handlePanelVisibility}
            onFileChange={handleFileChange}
          />

          <HeaderToolPanels
            activePanel={activePanel}
            resize={resize}
            setResize={setResize}
            rotate={rotate}
            setRotate={setRotate}
            effects={effects}
            setEffects={setEffects}
            tint={tint}
            setTint={setTint}
            compress={compress}
            setCompress={setCompress}
            format={format}
            setFormat={setFormat}
          />
        </div>

        <div className="flex items-center gap-3">
          <HeaderActions
            canApply={
              Boolean(selectedFileName) &&
              hasChanges &&
              applyStatus !== "processing"
            }
            canSave={canSave}
            isApplying={applyStatus === "processing"}
            onApply={handleApplyChanges}
            onSave={onSaveImage}
          />

          <UserMenu
            isVisible={isMenuVisible}
            username={username}
            onToggle={handleMenuVisibility}
          />
        </div>
      </header>

      {(selectedFileName || applyStatus !== "idle") && (
        <div
          className={`mx-auto mt-1 w-[min(calc(100vw-2rem),720px)] rounded-md border px-3 py-2 text-sm ${
            applyStatus === "error"
              ? "border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]"
              : "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--heading)]"
          }`}
        >
          {applyStatus === "processing" && "Processing image..."}
          {applyStatus === "success" &&
            selectedFileName &&
            `${selectedFileName} processed`}
          {applyStatus === "error" && "Could not process image"}
          {applyStatus === "idle" && selectedFileName}
        </div>
      )}
    </>
  );
}
