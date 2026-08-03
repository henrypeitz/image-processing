import type { ChangeEvent, SyntheticEvent } from "react";
import type { LoginPageProps, LoginFormData } from "../global/types";

import { useState } from "react";
import { KeyRound, Lock, Mail } from "lucide-react";
import { AuthShell } from "../components/auth/AuthShell";
import { AuthTextField } from "../components/auth/AuthTextField";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../services/api";

const demoCredentials = {
  email: import.meta.env.VITE_DEMO_EMAIL || "test@gmail.com",
  password: import.meta.env.VITE_DEMO_PASSWORD || "12345678",
};

const shouldShowDemoCredentials =
  import.meta.env.DEV || import.meta.env.VITE_SHOW_DEMO_LOGIN === "true";

export function LoginPage({ onSwitchToRegister }: LoginPageProps) {
  const { login, loading } = useAuth();

  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.currentTarget.name;
    const value = event.currentTarget.value;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleLogin(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      await login(formData);
      setFormData({ email: "", password: "" });
    } catch (error) {
      setError(getApiErrorMessage(error, "Email or password is invalid."));
    }
  }

  function handleUseDemoCredentials() {
    setFormData(demoCredentials);
    setError(null);
  }

  return (
    <AuthShell>
      <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
        <div className="text-left">
          <p className="text-sm font-medium text-[var(--accent)]">
            Welcome back
          </p>

          <h2 className="mt-2 text-3xl font-semibold">Login</h2>
        </div>

        {shouldShowDemoCredentials && (
          <div className="rounded-md border border-[var(--border)] bg-[var(--surface-soft)] p-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-[var(--heading)]">
                  Test account
                </p>
                <p className="mt-1 text-[var(--muted)]">
                  {demoCredentials.email} / {demoCredentials.password}
                </p>
              </div>

              <button
                type="button"
                className="flex h-9 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-muted)]"
                onClick={handleUseDemoCredentials}
              >
                <KeyRound className="h-4 w-4" />
                Fill
              </button>
            </div>
          </div>
        )}

        <form className="flex flex-col gap-4" onSubmit={handleLogin}>
          <AuthTextField
            id="login-email"
            name="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <AuthTextField
            id="login-password"
            name="password"
            label="Password"
            type="password"
            placeholder="Your password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {error && (
            <p className="rounded-md bg-[var(--danger-soft)] px-3 py-2 text-sm font-medium text-[var(--danger)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-12 cursor-pointer items-center justify-center gap-2 rounded-md bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--surface)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            className="cursor-pointer font-medium text-[var(--muted)] transition-colors hover:text-[var(--heading)]"
          >
            Forgot password?
          </button>

          <button
            type="button"
            onClick={onSwitchToRegister}
            className="flex cursor-pointer items-center gap-2 font-semibold text-[var(--accent)] transition-colors hover:text-[var(--heading)]"
          >
            <Mail className="h-4 w-4" />
            Create account
          </button>
        </div>
      </div>
    </AuthShell>
  );
}
