import type { ReactNode } from "react";

interface AuthShellProps {
  children: ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-8">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-xl shadow-black/10 md:grid-cols-[0.95fr_1.05fr]">
        <div className="flex min-h-72 flex-col justify-between bg-[var(--auth-panel)] p-8 text-left text-white">
          <div>
            <div className="mb-8 flex h-11 w-11 items-center justify-center rounded-md bg-amber-300 text-lg font-bold text-zinc-950">
              IP
            </div>
            <h1 className="max-w-sm text-3xl font-semibold leading-tight">
              Image editing with your work kept close.
            </h1>
          </div>

          <p className="mt-10 max-w-xs text-sm leading-6 text-zinc-300">
            Sign in to process images, review recent edits, and export when the
            result is ready.
          </p>
        </div>

        <div className="bg-[var(--surface)] p-6 sm:p-8 md:p-10">
          {children}
        </div>
      </section>
    </main>
  );
}
