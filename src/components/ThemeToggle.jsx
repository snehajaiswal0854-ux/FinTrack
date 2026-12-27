// FinTrack – theme toggle button for the navbar.
// Shows a moon in Light Mode (click for Dark Mode) and a sun in Dark Mode.

import Icon from './Icon.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
    >
      <span className="theme-toggle__icon" key={theme}>
        <Icon name={isDark ? 'sun' : 'moon'} size={19} />
      </span>
    </button>
  );
}
