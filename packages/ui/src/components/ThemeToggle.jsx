import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'drtein.theme';
const root = document.documentElement;

/** Each app's index.html applies the saved theme before first paint, so black never flashes white. */
export default function ThemeToggle({ toDarkLabel, toLightLabel }) {
  const [dark, setDark] = useState(root.dataset.bsTheme === 'dark');
  const Icon = dark ? Sun : Moon;

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    root.dataset.bsTheme = next;
    setDark(!dark);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Without storage the choice lasts for this visit only.
    }
  };

  const label = dark ? toLightLabel : toDarkLabel;
  return (
    <button type="button" className="dt-icon-button" onClick={toggle} aria-label={label} title={label}>
      <Icon size={21} aria-hidden="true" />
    </button>
  );
}
