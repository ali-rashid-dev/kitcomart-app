import * as SecureStore from 'expo-secure-store';
import { Platform, useColorScheme } from 'react-native';
import * as SystemUI from 'expo-system-ui';
import { useColorScheme as useNativeWindColorScheme } from 'nativewind';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  Colors,
  type AppTheme,
  type ResolvedTheme,
  type ThemeMode,
} from '@/constants/theme';

type ThemeContextValue = {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  theme: AppTheme;
  ready: boolean;
  error?: string;
  saving: boolean;
  setMode: (mode: ThemeMode) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = 'kitcomart-theme';

function parseMode(value: string | null | undefined): ThemeMode | null {
  return value === 'light' || value === 'dark' || value === 'system' ? value : null;
}

function getWebMode(): ThemeMode | null {
  const value = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith(`${STORAGE_KEY}=`))
    ?.slice(STORAGE_KEY.length + 1);
  return parseMode(value);
}

function saveWebMode(mode: ThemeMode) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${STORAGE_KEY}=${mode}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function ThemeSettingsProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const nativeWindColorScheme = useNativeWindColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const modeRef = useRef<ThemeMode>('system');
  const saveInFlight = useRef(false);
  const resolvedTheme: ResolvedTheme =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;
  const theme = Colors[resolvedTheme];

  useEffect(() => {
    let active = true;
    const loadMode = async () => {
      try {
        const saved =
          Platform.OS === 'web'
            ? getWebMode()
            : parseMode(await SecureStore.getItemAsync(STORAGE_KEY));
        if (active && saved) {
          modeRef.current = saved;
          setModeState(saved);
        }
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Unable to load theme preference.');
        }
      } finally {
        if (active) setReady(true);
      }
    };
    void loadMode();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.background).catch((cause: unknown) => {
      console.warn('Unable to update the application background color.', cause);
    });
  }, [theme.background]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const root = document.documentElement;
    root.style.colorScheme = resolvedTheme;
    root.style.backgroundColor = theme.background;
    root.dataset.theme = resolvedTheme;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.classList.toggle('light', resolvedTheme === 'light');
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = theme.background;
  }, [resolvedTheme, theme.background]);

  useEffect(() => {
    if (nativeWindColorScheme.colorScheme !== resolvedTheme) {
      nativeWindColorScheme.setColorScheme(resolvedTheme);
    }
  }, [nativeWindColorScheme, resolvedTheme]);

  const setMode = useCallback(async (nextMode: ThemeMode) => {
    if (saveInFlight.current) return;
    const previous = modeRef.current;
    if (previous === nextMode) return;
    saveInFlight.current = true;
    setSaving(true);
    setError(undefined);
    modeRef.current = nextMode;
    setModeState(nextMode);
    try {
      if (Platform.OS === 'web') saveWebMode(nextMode);
      else await SecureStore.setItemAsync(STORAGE_KEY, nextMode);
    } catch (cause) {
      modeRef.current = previous;
      setModeState(previous);
      const message = cause instanceof Error ? cause.message : 'Unable to save theme preference.';
      setError(message);
      throw new Error(message);
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  }, []);

  const value = useMemo(
    () => ({ mode, resolvedTheme, theme, ready, error, saving, setMode }),
    [mode, resolvedTheme, theme, ready, error, saving, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeSettings() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useThemeSettings must be used within ThemeSettingsProvider.');
  }
  return value;
}
