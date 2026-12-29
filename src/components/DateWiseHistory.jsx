// FinTrack – date-wise transaction history.
// Groups transactions by their real transaction date (newest date first),
// shows daily totals and the running balance after each transaction.

import Icon from './Icon.jsx';
import { formatCurrency } from '../utils/calculations.js';
import { getCategoryClass } from '../utils/categories.js';
import {
  addRunningBalances,
  formatCreatedTime,
  getRelativeDayLabel,
  groupTransactionsByDate,
} from '../utils/dateTracking.js';

export default function DateWiseHistory({
  transactions,
  filteredTransactions,
  openingBalance,
  onEdit,
  onDelete,
  onAdd,
  onClearFilters,
}) {
  // No transactions at all yet.
  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon">
          <Icon name="inbox" size={26} />
        </span>
        <p className="empty-state__title">No transactions yet.</p>
        <p className="empty-state__text">
          Your history is empty. Add your first income or expense to get started.
        </p>
        <button type="button" className="btn btn--primary" onClick={onAdd}>
          <Icon name="plus" size={18} />
          Add Transaction
        </button>
      </div>
    );
  }

  // Transactions exist, but none match the current search or filters.
  if (filteredTransactions.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon">
          <Icon name="search" size={24} />
        </span>
        <p className="empty-state__title">No matching transactions</p>
        <p className="empty-state__text">
          No transactions match the current search or filters. Try changing them.
        </p>
        <button type="button" className="btn btn--ghost" onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }

  // Running balance uses ALL transactions, so the balance stays correct
  // even when a filter hides some rows.
  const balances = addRunningBalances(transactions, openingBalance);
  const balanceById = new Map(balances.map((item) => [item.id, item.runningBalance]));
  const groups = groupTransactionsByDate(filteredTransactions, balanceById);

  return (
    <div className="day-list">
      {groups.map((group) => {
        const relativeLabel = getRelativeDayLabel(group.date);
        const { income, expenses, net } = group.totals;

        return (
          <section key={group.date} className="day-group" aria-label={group.label}>
            <header className="day-group__head">
              <div>
                <h3 className="day-group__date">
                  {group.label}
                  {relativeLabel && <span className="day-group__badge">{relativeLabel}</span>}
                </h3>
                <p className="day-group__meta">
                  {group.transactions.length}{' '}
                  {group.transactions.length === 1 ? 'transaction' : 'transactions'}
                </p>
              </div>

              <dl className="day-group__stats">
                <div className="day-stat day-stat--income">
                  <dt>Received</dt>
                  <dd>
                    {income > 0 ? '+' : ''}
                    {formatCurrency(income)}
                  </dd>
                </div>
                <div className="day-stat day-stat--expense">
                  <dt>Spent</dt>
                  <dd>
                    {expenses > 0 ? '−' : ''}
                    {formatCurrency(expenses)}
                  </dd>
                </div>
                <div
                  className={`day-stat day-stat--net ${net > 0 ? 'is-positive' : ''} ${
                    net < 0 ? 'is-negative' : ''
                  }`}
                >
                  <dt>Net change</dt>
                  <dd>
                    {net > 0 ? '+' : net < 0 ? '−' : ''}
                    {formatCurrency(Math.abs(net))}
                  </dd>
                </div>
              </dl>
            </header>

            <ul className="day-rows">
              {group.transactions.map((transaction) => {
                const isIncome = transaction.type === 'income';
                const time = formatCreatedTime(transaction.createdAt);
                const categoryClass = getCategoryClass(transaction.category);

                return (
                  <li
                    key={transaction.id}
                    className={`day-row day-row--${transaction.type}`}
                  >
                    <span className={`tx-icon tx-icon--${transaction.type} ${categoryClass}`}>
                      <Icon name={transaction.category.toLowerCase()} size={18} />
                    </span>

                    <div className="day-row__info">
                      <p className="tx-title">{transaction.title}</p>
                      <p className="day-row__meta">
                        <span className={`category-pill ${categoryClass}`}>
                          {transaction.category}
                        </span>
                        <span className={`type-pill type-pill--${transaction.type}`}>
                          {isIncome ? 'Income' : 'Expense'}
                        </span>
                        {time && <span className="day-row__time">{time}</span>}
                      </p>
                      {transaction.description && (
                        <p className="tx-desc day-row__desc">{transaction.description}</p>
                      )}
                    </div>

                    <div className="day-row__amounts">
                      <p className={`tx-amount tx-amount--${transaction.type}`}>
                        {isIncome ? '+' : '−'}
                        {formatCurrency(transaction.amount)}
                      </p>
                      {transaction.runningBalance !== undefined && (
                        <p className="day-row__balance">
                          Balance {formatCurrency(transaction.runningBalance)}
                        </p>
                      )}
                    </div>

                    <div className="day-row__actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onEdit(transaction)}
                        aria-label={`Edit ${transaction.title}`}
                        title="Edit transaction"
                      >
                        <Icon name="edit" size={17} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => onDelete(transaction)}
                        aria-label={`Delete ${transaction.title}`}
                        title="Delete transaction"
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
