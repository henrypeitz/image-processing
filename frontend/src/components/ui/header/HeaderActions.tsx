import { Check, Loader2, Save } from "lucide-react";
import { useState } from "react";

import type { HeaderActionsProps } from "./types";

export function HeaderActions({
  canApply,
  canSave,
  isApplying,
  onApply,
  onSave,
}: HeaderActionsProps) {
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    setIsSaving(true);

    try {
      await onSave();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className="flex h-10 items-center gap-2 rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-3 text-sm font-medium text-[var(--heading)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        disabled={!canApply || isApplying}
        onClick={onApply}
      >
        {isApplying ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Check className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">Apply</span>
      </button>

      <button
        type="button"
        className="flex h-10 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--heading)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        disabled={!canSave || isSaving}
        onClick={handleSave}
      >
        {isSaving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">Save</span>
      </button>
    </div>
  );
}
