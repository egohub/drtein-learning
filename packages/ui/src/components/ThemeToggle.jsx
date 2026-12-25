import { Moon, Sun } from 'lucide-react';
import { setTheme, useTheme } from '../theme.js';

export default function ThemeToggle({ toDarkLabel, toLightLabel }) {
  const dark = useTheme() === 'dark';
  const Icon = dark ? Sun : Moon;
  const label = dark ? toLightLabel : toDarkLabel;
  return (
    <button type="button" className="dt-icon-button" onClick={() => setTheme(dark ? 'light' : 'dark')} aria-label={label} title={label}>
      <Icon size={21} aria-hidden="true" />
    </button>
  );
}
