import { useEffect, useState } from "react";
import type {
  LoginFormData,
  Props,
  RegisterFormData,
} from "../global/types";
import {
  clearAuthData,
  getCurrentUserRequest,
  getStoredUser,
  loginRequest,
  registerRequest,
  setAuthData,
} from "../services/auth.service";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<string | null>(() => getStoredUser());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadCurrentUser() {
      try {
        const res = await getCurrentUserRequest();

        setAuthData(res.user);
        setUser(JSON.stringify(res.user));
      } catch {
        clearAuthData();
        setUser(null);
      }
    }

    void loadCurrentUser();
  }, []);

  async function login(credentials: LoginFormData) {
    setLoading(true);

    try {
      const res = await loginRequest(credentials);

      setAuthData(res.user);
      setUser(JSON.stringify(res.user));
    } finally {
      setLoading(false);
    }
  }

  async function register(credentials: RegisterFormData) {
    setLoading(true);

    try {
      const res = await registerRequest(credentials);

      setAuthData(res.user);
      setUser(JSON.stringify(res.user));
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await clearAuthData();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
