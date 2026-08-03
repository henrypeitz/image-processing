import { FlipHorizontal, FlipVertical } from "lucide-react";

import type { MimeType } from "../../../global/types";
import type { HeaderToolPanelsProps } from "./types";

import { formatOptions } from "../../../global/constants";
import { clampNumber, panelButtonClass } from "./headerStyles";

export function HeaderToolPanels({
  activePanel,
  resize,
  setResize,
  rotate,
  setRotate,
  effects,
  setEffects,
  tint,
  setTint,
  compress,
  setCompress,
  format,
  setFormat,
}: HeaderToolPanelsProps) {
  if (!activePanel) return null;

  return (
    <div className="animate-menu-pop absolute top-[calc(100%+10px)] left-1/2 z-20 w-[min(calc(100vw-2rem),420px)] -translate-x-1/2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--heading)] shadow-lg">
      {activePanel === "resize" && (
        <div className="grid gap-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={resize.enabled}
              onChange={(event) =>
                setResize((previousResize) => ({
                  ...previousResize,
                  enabled: event.target.checked,
                }))
              }
            />
            Resize
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="grid gap-1 text-xs font-medium text-[var(--text)]">
              Width
              <input
                type="number"
                min={1}
                max={8000}
                value={resize.width}
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-2 text-sm text-[var(--heading)]"
                onChange={(event) =>
                  setResize((previousResize) => ({
                    ...previousResize,
                    width: clampNumber(Number(event.target.value), 1, 8000),
                  }))
                }
              />
            </label>

            <label className="grid gap-1 text-xs font-medium text-[var(--text)]">
              Height
              <input
                type="number"
                min={1}
                max={8000}
                value={resize.height}
                placeholder="Auto"
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-2 text-sm text-[var(--heading)]"
                onChange={(event) =>
                  setResize((previousResize) => ({
                    ...previousResize,
                    height: event.target.value,
                  }))
                }
              />
            </label>
          </div>
        </div>
      )}

      {activePanel === "rotate" && (
        <div className="grid gap-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={rotate.enabled}
              onChange={(event) =>
                setRotate((previousRotate) => ({
                  ...previousRotate,
                  enabled: event.target.checked,
                }))
              }
            />
            Rotate
          </label>

          <label className="grid gap-1 text-xs font-medium text-[var(--text)]">
            Angle
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={rotate.angle}
              onChange={(event) =>
                setRotate((previousRotate) => ({
                  ...previousRotate,
                  angle: Number(event.target.value),
                }))
              }
            />
            <input
              type="number"
              min={-180}
              max={180}
              value={rotate.angle}
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-2 text-sm text-[var(--heading)]"
              onChange={(event) =>
                setRotate((previousRotate) => ({
                  ...previousRotate,
                  angle: clampNumber(Number(event.target.value), -180, 180),
                }))
              }
            />
          </label>
        </div>
      )}

      {activePanel === "effects" && (
        <div className="grid gap-3">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              className={panelButtonClass(effects.grayscale)}
              onClick={() =>
                setEffects((previousEffects) => ({
                  ...previousEffects,
                  grayscale: !previousEffects.grayscale,
                }))
              }
            >
              Gray
            </button>

            <button
              type="button"
              className={panelButtonClass(effects.flip)}
              onClick={() =>
                setEffects((previousEffects) => ({
                  ...previousEffects,
                  flip: !previousEffects.flip,
                }))
              }
              aria-label="Flip vertical"
            >
              <FlipVertical className="h-4 w-4" />
            </button>

            <button
              type="button"
              className={panelButtonClass(effects.flop)}
              onClick={() =>
                setEffects((previousEffects) => ({
                  ...previousEffects,
                  flop: !previousEffects.flop,
                }))
              }
              aria-label="Flip horizontal"
            >
              <FlipHorizontal className="h-4 w-4" />
            </button>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={effects.blur}
              onChange={(event) =>
                setEffects((previousEffects) => ({
                  ...previousEffects,
                  blur: event.target.checked,
                }))
              }
            />
            Blur
          </label>

          <label className="grid gap-1 text-xs font-medium text-[var(--text)]">
            Sigma
            <input
              type="range"
              min={0.3}
              max={100}
              step={0.1}
              value={effects.sigma}
              onChange={(event) =>
                setEffects((previousEffects) => ({
                  ...previousEffects,
                  sigma: Number(event.target.value),
                }))
              }
            />
            <input
              type="number"
              min={0.3}
              max={100}
              step={0.1}
              value={effects.sigma}
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-2 text-sm text-[var(--heading)]"
              onChange={(event) =>
                setEffects((previousEffects) => ({
                  ...previousEffects,
                  sigma: clampNumber(Number(event.target.value), 0.3, 100),
                }))
              }
            />
          </label>
        </div>
      )}

      {activePanel === "tint" && (
        <div className="grid gap-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={tint.enabled}
              onChange={(event) =>
                setTint((previousTint) => ({
                  ...previousTint,
                  enabled: event.target.checked,
                }))
              }
            />
            Tint
          </label>

          <div className="grid grid-cols-3 gap-2">
            {(["r", "g", "b"] as const).map((channel) => (
              <label
                key={channel}
                className="grid gap-1 text-xs font-medium uppercase text-[var(--text)]"
              >
                {channel}
                <input
                  type="number"
                  min={0}
                  max={255}
                  value={tint[channel]}
                  className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-2 text-sm text-[var(--heading)]"
                  onChange={(event) =>
                    setTint((previousTint) => ({
                      ...previousTint,
                      [channel]: clampNumber(
                        Number(event.target.value),
                        0,
                        255,
                      ),
                    }))
                  }
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {activePanel === "compress" && (
        <div className="grid gap-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={compress.enabled}
              onChange={(event) =>
                setCompress((previousCompress) => ({
                  ...previousCompress,
                  enabled: event.target.checked,
                }))
              }
            />
            Compress
          </label>

          <label className="grid gap-1 text-xs font-medium text-[var(--text)]">
            Type
            <select
              value={compress.mimetype}
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-sm text-[var(--heading)]"
              onChange={(event) =>
                setCompress((previousCompress) => ({
                  ...previousCompress,
                  mimetype: event.target.value as MimeType,
                }))
              }
            >
              {formatOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-xs font-medium text-[var(--text)]">
            Quality
            <input
              type="range"
              min={1}
              max={100}
              value={compress.quality}
              onChange={(event) =>
                setCompress((previousCompress) => ({
                  ...previousCompress,
                  quality: Number(event.target.value),
                }))
              }
            />
            <input
              type="number"
              min={1}
              max={100}
              value={compress.quality}
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-2 text-sm text-[var(--heading)]"
              onChange={(event) =>
                setCompress((previousCompress) => ({
                  ...previousCompress,
                  quality: clampNumber(Number(event.target.value), 1, 100),
                }))
              }
            />
          </label>
        </div>
      )}

      {activePanel === "format" && (
        <div className="grid gap-3">
          <label className="grid gap-1 text-xs font-medium text-[var(--text)]">
            Original
            <input
              type="text"
              value={format.original_mimetype}
              readOnly
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-2 text-sm text-[var(--heading)]"
            />
          </label>

          <label className="grid gap-1 text-xs font-medium text-[var(--text)]">
            New
            <select
              value={format.new_mimetype ?? ""}
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-sm text-[var(--heading)]"
              onChange={(event) =>
                setFormat((previousFormat) => ({
                  ...previousFormat,
                  new_mimetype: event.target.value
                    ? (event.target.value as MimeType)
                    : null,
                }))
              }
            >
              <option value="">Original</option>
              {formatOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
