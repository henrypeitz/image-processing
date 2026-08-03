import type {
  LoginFormData,
  RegisterFormData,
  UserData,
} from "../global/types";
import { USER_KEY } from "../global/constants";
import { api } from "./api";

type AuthResponse = {
  user: UserData;
};

/**
 * Fazer a request pro backend com as credenciais de login.
 * @param credentials - Credenciais do usuário
 * @returns não sei ainda lol
 */
export async function loginRequest(credentials: LoginFormData) {
  const res = await api.post<AuthResponse>("/auth/login", credentials);

  return res.data;
}

/**
 * Fazer a request pro backend com as credenciais de registro.
 * @param credentials - Credenciais do usuário
 * @returns não sei ainda lol
 */
export async function registerRequest(credentials: RegisterFormData) {
  const res = await api.post<AuthResponse>("/auth/register", credentials);

  return res.data;
}

/**
 *
 * @param user - Dados do usuário logado
 */
export function setAuthData(user: UserData) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));

  return;
}

/**
 * Retorna o usuário armazenado no localStorage
 * @returns string | null
 */
export function getStoredUser() {
  const user = localStorage.getItem(USER_KEY);

  if (!user) return null;

  return user;
}

export async function getCurrentUserRequest() {
  const res = await api.get<AuthResponse>("/auth/me");

  return res.data;
}

/**
 * Remove os dados armazenados no localStorage (Deslogar usuário)
 *
 */
export async function clearAuthData() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("app_token");

  try {
    await api.post("/auth/logout");
  } catch {
    console.log("Aconteceu algum erro no logout");
  }

  return;
}
