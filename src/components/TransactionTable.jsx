// FinTrack – transaction table.
// One row per transaction. On small screens CSS turns each row into a card.

import Icon from './Icon.jsx';
import { formatCurrency, formatDate } from '../utils/calculations.js';
import { getCategoryClass } from '../utils/categories.js';

export default function TransactionTable({ transactions, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="tx-table">
        <thead>
          <tr>
            <th scope="col">Transaction</th>
            <th scope="col">Category</th>
            <th scope="col">Date</th>
            <th scope="col">Type</th>
            <th scope="col" className="tx-table__amount-col">
              Amount
            </th>
            <th scope="col" className="tx-table__actions-col">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const isIncome = transaction.type === 'income';
            const categoryClass = getCategoryClass(transaction.category);

            return (
              <tr key={transaction.id}>
                <td data-label="Transaction">
                  <div className="tx-title-cell">
                    <span className={`tx-icon tx-icon--${transaction.type} ${categoryClass}`}>
                      <Icon name={transaction.category.toLowerCase()} size={18} />
                    </span>
                    <div className="tx-title-text">
                      <p className="tx-title">{transaction.title}</p>
                      {transaction.description && (
                        <p className="tx-desc">{transaction.description}</p>
                      )}
                    </div>
                  </div>
                </td>

                <td data-label="Category">
                  <span className={`category-pill ${categoryClass}`}>{transaction.category}</span>
                </td>

                <td data-label="Date" className="tx-date">
                  {formatDate(transaction.date)}
                </td>

                <td data-label="Type">
                  <span className={`type-pill type-pill--${transaction.type}`}>
                    {isIncome ? 'Income' : 'Expense'}
                  </span>
                </td>

                <td data-label="Amount" className={`tx-amount tx-amount--${transaction.type}`}>
                  {isIncome ? '+' : '−'}
                  {formatCurrency(transaction.amount)}
                </td>

                <td data-label="Actions" className="tx-actions">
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
