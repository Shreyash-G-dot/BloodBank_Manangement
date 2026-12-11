import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const ThemeContext = createContext({
  theme: 'dark',
  isDark: true,
  toggleTheme: () => {},
  setTheme: () => {},
});

const STORAGE_KEY = 'hemopulse_theme';

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'dark';
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const isDark = theme === 'dark';
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#280D19' : '#A71940');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const setTheme = useCallback((next) => {
    setThemeState(next === 'light' ? 'light' : 'dark');
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeToggle({ className = '', compact = false }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Warm Ivory Light Mode' : 'Switch to Deep Burgundy Dark Mode'}
      className={`group inline-flex items-center justify-center gap-1.5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${
        isDark
          ? 'border-[#D98A9E]/25 bg-[#401426]/70 text-[#F8EDEF] hover:border-[#E64B68]/50 hover:bg-[#A71940]/30'
          : 'border-[#A71940]/20 bg-white/85 text-[#280D19] hover:border-[#A71940]/45 hover:bg-[#F8EDEF]'
      } ${compact ? 'p-2' : 'px-3 py-2 text-xs font-semibold'} ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[#D98A9E] transition-transform duration-300 group-hover:rotate-45 group-hover:text-[#F8EDEF]" />
      ) : (
        <Moon className="h-4 w-4 text-[#A71940] transition-transform duration-300 group-hover:-rotate-12" />
      )}
      {!compact && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}
