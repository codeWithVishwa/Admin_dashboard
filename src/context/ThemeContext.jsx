import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);
const LS_THEME = 'adminDashboard:theme:v1';

function applyThemeToDom(theme) {
  const mode = theme === 'dark' ? 'dark' : 'light';
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light'); // 'light' | 'dark'

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_THEME);
      const initial = saved === 'dark' ? 'dark' : 'light';
      setThemeState(initial);
      applyThemeToDom(initial);
    } catch {
      applyThemeToDom('light');
    }
  }, []);

  const setTheme = useCallback((next) => {
    const mode = next === 'dark' ? 'dark' : 'light';
    setThemeState(mode);
    applyThemeToDom(mode);
    try {
      localStorage.setItem(LS_THEME, mode);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const mode = prev === 'dark' ? 'light' : 'dark';
      applyThemeToDom(mode);
      try {
        localStorage.setItem(LS_THEME, mode);
      } catch {
        // ignore
      }
      return mode;
    });
  }, []);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
