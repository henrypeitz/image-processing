export function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function toolButtonClass(isActive: boolean) {
  const activeClasses =
    "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--heading)] shadow-sm";
  const idleClasses =
    "border-[var(--border)] bg-[var(--surface)] text-[var(--heading)] hover:bg-[var(--surface-muted)]";

  return [
    "flex aspect-square h-full cursor-pointer items-center justify-center rounded-md border transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50",
    isActive ? activeClasses : idleClasses,
  ].join(" ");
}

export function panelButtonClass(isActive: boolean) {
  return [
    "flex h-9 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-medium transition-all duration-200",
    isActive
      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--heading)]"
      : "border-[var(--border)] bg-[var(--surface)] text-[var(--heading)] hover:bg-[var(--surface-muted)]",
  ].join(" ");
}
