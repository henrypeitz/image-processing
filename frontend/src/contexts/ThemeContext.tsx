import { useState, useEffect } from "react";
import type { Props } from "../global/types";
import { ThemeContext } from "./theme-context";

export function ThemeProvider({ children }: Props) {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("darkMode") === "true",
  );

  useEffect(() => {
    localStorage.setItem("darkMode", String(darkMode));

    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
}
