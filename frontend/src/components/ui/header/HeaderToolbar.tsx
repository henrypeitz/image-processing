import {
  Blend,
  FileArchive,
  FileType,
  Palette,
  PlusIcon,
  RotateCw,
  VectorSquare,
} from "lucide-react";

import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";
import type { ToolbarPanel } from "../../../global/types";
import type { HeaderToolbarProps } from "./types";

import { toolButtonClass } from "./headerStyles";

const toolbarItems: {
  panel: ToolbarPanel;
  icon: ComponentType<LucideProps>;
  label: string;
}[] = [
  { panel: "resize", icon: VectorSquare, label: "Resize" },
  { panel: "rotate", icon: RotateCw, label: "Rotate" },
  { panel: "effects", icon: Blend, label: "Effects" },
  { panel: "tint", icon: Palette, label: "Tint" },
  { panel: "compress", icon: FileArchive, label: "Compress" },
  { panel: "format", icon: FileType, label: "Change format" },
];

export function HeaderToolbar({
  isToolbarVisible,
  activePanel,
  activeStates,
  fileInputRef,
  onTogglePanel,
  onFileChange,
}: HeaderToolbarProps) {
  return (
    <div
      className={`relative flex min-h-12 min-w-0 justify-center transition-all duration-300 ease-out ${
        isToolbarVisible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-2 opacity-0"
      }`}
    >
      <div className="grid grid-cols-4 grid-rows-2 gap-2 sm:h-12 sm:grid-cols-7 sm:grid-rows-1 sm:gap-3">
        {toolbarItems.map(({ panel, icon: Icon, label }) => {
          const isActive = activeStates[panel];

          return (
            <button
              key={panel}
              type="button"
              className={toolButtonClass(isActive || activePanel === panel)}
              aria-label={label}
              aria-pressed={isActive}
              onClick={() => onTogglePanel(panel)}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFileChange}
        />

        <button
          type="button"
          className="flex aspect-square h-full cursor-pointer items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--heading)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--surface-muted)]"
          aria-label="Adicionar imagem"
          onClick={() => fileInputRef.current?.click()}
        >
          <PlusIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
