import { createContext } from "react";

import type { ThemeContextType } from "../global/types";

export const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined,
);
