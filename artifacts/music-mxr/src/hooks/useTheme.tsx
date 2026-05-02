import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Theme = "default" | "glass" | "neon" | "studio";

export interface ThemeDefinition {
  id: Theme;
  label: string;
  dotA: string;
  dotB: string;
}

export const THEMES: ThemeDefinition[] = [
  { id: "default", label: "Default",  dotA: "#00d4f5", dotB: "#f5c000" },
  { id: "glass",   label: "Glass",    dotA: "#00e5ff", dotB: "#b47aff" },
  { id: "neon",    label: "Neon",     dotA: "#00ff41", dotB: "#ff0080" },
  { id: "studio",  label: "Studio",   dotA: "#f59e0b", dotB: "#38bdf8" },
];

interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "default",
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    try { return (localStorage.getItem("mxr-theme") as Theme) || "default"; } catch { return "default"; }
  });

  const setTheme = (t: Theme) => {
    setThemeState(t);
    try { localStorage.setItem("mxr-theme", t); } catch {}
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "default") {
      delete root.dataset.theme;
    } else {
      root.dataset.theme = theme;
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
