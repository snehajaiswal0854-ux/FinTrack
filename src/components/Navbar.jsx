// FinTrack – top bar with the current page name, today's date,
// the theme toggle and the add button.

import Icon from './Icon.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  transactions: 'Transactions',
};

export default function Navbar({ activePage, onMenuClick, onAddClick }) {
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className="icon-btn navbar__menu"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Icon name="menu" size={20} />
        </button>
        <div>
          <p className="navbar__page">{PAGE_TITLES[activePage]}</p>
          <p className="navbar__date">{todayLabel}</p>
        </div>
      </div>

      <div className="navbar__actions">
        <ThemeToggle />
        <button type="button" className="btn btn--primary navbar__add" onClick={onAddClick}>
          <Icon name="plus" size={18} />
          <span className="navbar__add-full">Add Transaction</span>
          <span className="navbar__add-short">Add</span>
        </button>
      </div>
    </header>
  );
}
