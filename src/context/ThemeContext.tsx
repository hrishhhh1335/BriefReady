import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { CursorGrid } from '../components/CursorGrid';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'briefready_theme';

interface ThemeContextValue {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  const [transitionKey, setTransitionKey] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const fadeTimerRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
      if (unmountTimerRef.current !== null) window.clearTimeout(unmountTimerRef.current);
    };
  }, []);

  const triggerGridTransition = () => {
    if (prefersReducedMotion()) return;

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    if (unmountTimerRef.current !== null) window.clearTimeout(unmountTimerRef.current);

    setTransitionKey((k) => k + 1);
    setIsFadingOut(false);
    setIsTransitioning(true);

    fadeTimerRef.current = window.setTimeout(() => {
      setIsFadingOut(true);
    }, 1500);

    unmountTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
      setIsFadingOut(false);
    }, 1800);
  };

  const setTheme = (next: Theme) => {
    if (next !== theme) {
      setThemeState(next);
      triggerGridTransition();
    }
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
    triggerGridTransition();
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme, setTheme }}>
      {children}
      {isTransitioning && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-[100] transition-opacity duration-300 ${
            isFadingOut ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <CursorGrid
            key={transitionKey}
            cellSize={56}
            gridStyle="lines"
            intro={true}
            clickPulse={false}
            ambient={0}
            gridOpacity={0.22}
            fillOpacity={0.12}
            maxOpacity={0.95}
            edgeFade={0.15}
            lightMode={theme === 'light'}
            color={theme === 'dark' ? '#60A5FA' : '#1E40AF'}
            gridColor={theme === 'dark' ? '#38BDF8' : '#2563EB'}
          />
        </div>
      )}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
