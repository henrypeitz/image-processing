import type { InputHTMLAttributes } from "react";

interface AuthTextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function AuthTextField({ label, id, ...props }: AuthTextFieldProps) {
  return (
    <label className="block text-left" htmlFor={id}>
      <span className="mb-2 block text-sm font-medium text-[var(--text)]">
        {label}
      </span>
      <input
        id={id}
        className="h-12 w-full rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-4 text-sm text-[var(--heading)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-amber-400 focus:bg-[var(--surface)]"
        {...props}
      />
    </label>
  );
}
