import { createClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";

const url = env.supabaseUrl;
const key = env.supabaseServiceRoleKey;

if (!key || !url) {
  throw new Error("Variáveis do Supabase não configuradas");
}

export const supabase = createClient(url, key, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
