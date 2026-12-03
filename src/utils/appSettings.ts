import { useCallback, useEffect, useState } from 'react';
import { AppSettings } from '../types/apice';

const SETTINGS_STORAGE_KEY = 'apice_app_settings_v1';
const SETTINGS_EVENT_NAME = 'apice-app-settings-changed';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  soundsEnabled: true,
  vibrationEnabled: true,
  predictionEnabled: true,
  bossSoundsEnabled: true,
  victorySoundsEnabled: true,
  damageSoundsEnabled: true,
  bossAnimationsEnabled: true,
  bossAngryNotifsEnabled: true,
};

export function getAppSettings(): AppSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_APP_SETTINGS };
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APP_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_APP_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_APP_SETTINGS };
  }
}

export function saveAppSettings(next: AppSettings): AppSettings {
  const safe: AppSettings = {
    ...DEFAULT_APP_SETTINGS,
    ...next,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(safe));
      window.dispatchEvent(
        new CustomEvent<AppSettings>(SETTINGS_EVENT_NAME, { detail: safe })
      );
    } catch {
      // Ignore storage failures
    }
  }
  return safe;
}

export function updateAppSettings(patch: Partial<AppSettings>): AppSettings {
  const curr = getAppSettings();
  return saveAppSettings({ ...curr, ...patch });
}

export function resetAppSettings(): AppSettings {
  return saveAppSettings({ ...DEFAULT_APP_SETTINGS });
}

export function useAppSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => getAppSettings());

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<AppSettings>;
      if (custom.detail) {
        setSettings(custom.detail);
      } else {
        setSettings(getAppSettings());
      }
    };
    const storageHandler = (e: StorageEvent) => {
      if (e.key === SETTINGS_STORAGE_KEY) {
        setSettings(getAppSettings());
      }
    };
    window.addEventListener(SETTINGS_EVENT_NAME, handler);
    window.addEventListener('storage', storageHandler);
    return () => {
      window.removeEventListener(SETTINGS_EVENT_NAME, handler);
      window.removeEventListener('storage', storageHandler);
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings(updateAppSettings(patch));
  }, []);

  const restoreDefaults = useCallback(() => {
    setSettings(resetAppSettings());
  }, []);

  return {
    settings,
    updateSettings,
    restoreDefaults,
  };
}
