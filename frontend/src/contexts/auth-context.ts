import { createContext } from "react";

import type { AuthContextType } from "../global/types";

export const AuthContext = createContext<AuthContextType | null>(null);
