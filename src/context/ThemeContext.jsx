// FinTrack – theme context.
// Holds the selected theme ("light" or "dark"), keeps <html data-theme>
// in sync, and saves the choice in LocalStorage so a refresh restores it.

import { createContext, useContext, useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'fintrack-theme';

const ThemeContext = createContext(null);

// Read the saved theme once, before the first render.
// If nothing valid is saved, the app starts in Light Mode.
function getInitialTheme() {
  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
  } catch (error) {
    // Blocked storage: fall back to the default theme.
    console.warn('FinTrack: could not read the saved theme.', error);
  }
  return 'light';
}

// Write data-theme on <html>. Every CSS variable for the active theme hangs on it.
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const themeColor = theme === 'dark' ? '#171f2e' : '#f3f6fa';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', themeColor);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  // Set the attribute, update the browser bar color and save the choice
  // every time the theme changes (and once on first load).
  useEffect(() => {
    applyTheme(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
      console.warn('FinTrack: could not save the theme.', error);
    }
  }, [theme]);

  // Switch between Light and Dark Mode. The DOM attribute changes at once,
  // so charts and styles update in the same frame, without a page reload.
  function toggleTheme() {
    setTheme((currentTheme) => {
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      return nextTheme;
    });
  }

  // Set a specific theme (used when restoring a backup).
  function setThemeChoice(nextTheme) {
    if (nextTheme !== 'light' && nextTheme !== 'dark') return;
    applyTheme(nextTheme);
    setTheme(nextTheme);
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme: setThemeChoice }}>{children}</ThemeContext.Provider>
  );
}

// Small hook so components can read or switch the theme.
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
