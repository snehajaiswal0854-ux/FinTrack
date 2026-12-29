// FinTrack – the latest transactions shown on the dashboard.

import Icon from './Icon.jsx';
import { formatCurrency, formatDate } from '../utils/calculations.js';
import { getCategoryClass } from '../utils/categories.js';

export default function RecentTransactions({ transactions, onAdd }) {
  // Empty state when there are no transactions at all.
  if (transactions.length === 0) {
    return (
      <div className="empty-state empty-state--compact">
        <span className="empty-state__icon">
          <Icon name="inbox" size={24} />
        </span>
        <p className="empty-state__title">No transactions yet.</p>
        <p className="empty-state__text">Add your first income or expense to see it here.</p>
        <button type="button" className="btn btn--primary" onClick={onAdd}>
          <Icon name="plus" size={18} />
          Add Transaction
        </button>
      </div>
    );
  }

  return (
    <ul className="recent-list">
      {transactions.map((transaction) => {
        const isIncome = transaction.type === 'income';
        const categoryClass = getCategoryClass(transaction.category);
        return (
          <li key={transaction.id} className="recent-item">
            <span
              className={`recent-item__icon recent-item__icon--${transaction.type} ${categoryClass}`}
            >
              <Icon name={transaction.category.toLowerCase()} size={19} />
            </span>
            <div className="recent-item__info">
              <p className="recent-item__title">{transaction.title}</p>
              <p className="recent-item__meta">
                <span className={`category-pill ${categoryClass}`}>{transaction.category}</span>
                <span aria-hidden="true">·</span>
                <span>{formatDate(transaction.date)}</span>
              </p>
            </div>
            <p className={`recent-item__amount recent-item__amount--${transaction.type}`}>
              {isIncome ? '+' : '−'}
              {formatCurrency(transaction.amount)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
