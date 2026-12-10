"use client";

// Light/dark theme switch. The selected theme is saved in this browser.

import { useEffect, useState, type ReactNode } from "react";

type Theme = "light" | "dark";

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const saved = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(saved);
    document.documentElement.dataset.theme = saved;
    const syncTheme = (event: StorageEvent) => {
      if (event.key !== "ebook-theme") return;
      const next = event.newValue === "dark" ? "dark" : "light";
      setTheme(next);
      document.documentElement.dataset.theme = next;
    };
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("ebook-theme", next);
  }

  return (
    <>
      {children}
      <button
        type="button"
        className="global-theme-toggle"
        onClick={toggleTheme}
        aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
        aria-pressed={theme === "dark"}
        title={theme === "light" ? "Switch to Midnight Library" : "Switch to Ivory Academia"}
      >
        <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span>
        <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>
      </button>
    </>
  );
}
