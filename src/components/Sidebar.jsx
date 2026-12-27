// FinTrack – sidebar navigation with brand, page links and the clear-data button.

import Icon from './Icon.jsx';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'transactions', label: 'Transactions', icon: 'transactions' },
];

export default function Sidebar({ activePage, onNavigate, isOpen, onClose, onRequestClearAll }) {
  return (
    <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} aria-label="Main navigation">
      <div className="sidebar__brand">
        <span className="brand-mark" aria-hidden="true">
          ₹
        </span>
        <div>
          <span className="brand-name">FinTrack</span>
          <span className="brand-tagline">Understand Your Money. Manage It Better.</span>
        </div>
      </div>

      <button
        type="button"
        className="sidebar__close icon-btn"
        onClick={onClose}
        aria-label="Close navigation menu"
      >
        <Icon name="close" size={18} />
      </button>

      <nav className="sidebar__nav">
        <p className="sidebar__section-label">Menu</p>
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar__link ${isActive ? 'is-active' : ''}`}
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon name={item.icon} size={19} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="sidebar__footer">
        <p className="sidebar__section-label">Data</p>
        <button type="button" className="sidebar__clear" onClick={onRequestClearAll}>
          <Icon name="trash" size={17} />
          Clear all data
        </button>
        <p className="sidebar__note">
          Transactions are saved in this browser only. Clearing data removes all saved entries.
        </p>
      </div>
    </aside>
  );
}
