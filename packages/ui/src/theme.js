import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'drtein.theme';
const listeners = new Set();
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getTheme = () => (document.documentElement.dataset.bsTheme === 'dark' ? 'dark' : 'light');

/** Each app's index.html applies the saved theme before first paint, so black never flashes white. */
export function setTheme(theme) {
  document.documentElement.dataset.bsTheme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Without storage the choice lasts for this visit only.
  }
  listeners.forEach((listener) => listener());
}

export const useTheme = () => useSyncExternalStore(subscribe, getTheme);
