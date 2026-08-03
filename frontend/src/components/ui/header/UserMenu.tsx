import { LogOutIcon, Moon, Settings, Sun, User } from "lucide-react";

import { useAuth } from "../../../hooks/useAuth";
import { useTheme } from "../../../hooks/useTheme";
import type { UserMenuProps } from "./types";

export function UserMenu({ isVisible, username, onToggle }: UserMenuProps) {
  const { darkMode, setDarkMode } = useTheme();
  const { logout } = useAuth();

  function handleDarkMode() {
    setDarkMode((previousValue) => !previousValue);
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] transition-transform duration-200 hover:scale-105"
        onClick={onToggle}
        aria-label="Abrir informações do usuário"
        aria-expanded={isVisible}
      >
        <img
          className="h-10 w-10 rounded-full border border-[var(--border)]"
          src="/face.png"
          alt=""
        />
      </button>

      {isVisible && (
        <div className="animate-menu-pop absolute top-[calc(100%+8px)] right-0 z-10 w-[clamp(180px,22vw,240px)] origin-top-right rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text)] shadow-lg">
          <div className="grid h-12 grid-cols-[48px_minmax(0,1fr)] items-center text-center">
            <div className="flex items-center pl-[4px]">
              <img
                className="h-10 w-10 rounded-full border border-[var(--border)]"
                src="/face.png"
                alt=""
              />
            </div>

            <div className="flex items-center overflow-hidden whitespace-nowrap pl-1">
              Ola, {username}!
            </div>
          </div>

          <button
            type="button"
            className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-3 text-sm transition-all duration-200 hover:translate-x-1 hover:bg-[var(--surface-muted)]"
          >
            <User className="h-4 w-4" />
            Profile
          </button>

          <button
            type="button"
            className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-3 text-sm transition-all duration-200 hover:translate-x-1 hover:bg-[var(--surface-muted)]"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>

          <button
            type="button"
            className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-3 text-sm transition-all duration-200 hover:translate-x-1 hover:bg-[var(--surface-muted)]"
            onClick={handleDarkMode}
          >
            {darkMode ? (
              <>
                <Sun className="h-4 w-4" />
                Light mode
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" />
                Dark mode
              </>
            )}
          </button>

          <button
            type="button"
            className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-3 text-sm transition-all duration-200 hover:translate-x-1 hover:bg-[var(--surface-muted)]"
            onClick={logout}
          >
            <LogOutIcon className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
