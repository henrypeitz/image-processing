import type { ChangeEvent, SyntheticEvent } from "react";
import type { RegisterFormData, RegisterPageProps } from "../global/types";

import { useState } from "react";
import { MailPlus, UserPlus } from "lucide-react";
import { AuthShell } from "../components/auth/AuthShell";
import { AuthTextField } from "../components/auth/AuthTextField";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../services/api";

const initialFormData: RegisterFormData = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  inviteCode: "",
};

const shouldAskInviteCode =
  import.meta.env.VITE_REQUIRE_INVITE_CODE === "true";

export function RegisterPage({ onSwitchToLogin }: RegisterPageProps) {
  const { register, loading } = useAuth();

  const [formData, setFormData] = useState<RegisterFormData>(initialFormData);
  const [error, setError] = useState<string | null>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.currentTarget.name;
    const value = event.currentTarget.value;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleRegister(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      await register(formData);
      setFormData(initialFormData);
    } catch (error) {
      setError(getApiErrorMessage(error, "Could not create your account."));
    }
  }

  return (
    <AuthShell>
      <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
        <div className="text-left">
          <p className="text-sm font-medium text-[var(--accent)]">
            Start fresh
          </p>
          <h2 className="mt-2 text-3xl font-semibold">Register</h2>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleRegister}>
          <AuthTextField
            id="register-first-name"
            name="firstName"
            label="First name"
            type="text"
            placeholder="Your first name"
            autoComplete="given-name"
            value={formData.firstName}
            onChange={handleChange}
            required
          />

          <AuthTextField
            id="register-last-name"
            name="lastName"
            label="Last name"
            type="text"
            placeholder="Your last name"
            autoComplete="family-name"
            value={formData.lastName}
            onChange={handleChange}
            required
          />

          <AuthTextField
            id="register-email"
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
            id="register-password"
            name="password"
            label="Password"
            type="password"
            placeholder="Create a password"
            autoComplete="new-password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {shouldAskInviteCode && (
            <AuthTextField
              id="register-invite-code"
              name="inviteCode"
              label="Invite code"
              type="password"
              placeholder="Your invite code"
              autoComplete="off"
              value={formData.inviteCode}
              onChange={handleChange}
              required
            />
          )}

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
            <UserPlus className="h-4 w-4" />
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-[var(--muted)]">Already have an account?</span>

          <button
            type="button"
            className="flex cursor-pointer items-center gap-2 font-semibold text-[var(--accent)] transition-colors hover:text-[var(--heading)]"
            onClick={onSwitchToLogin}
          >
            <MailPlus className="h-4 w-4" />
            Login
          </button>
        </div>
      </div>
    </AuthShell>
  );
}
