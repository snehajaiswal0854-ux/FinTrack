// FinTrack – financial reports for the filtered transactions.
// Shows totals, a day-by-day breakdown and a monthly income vs expense summary.

import Icon from './Icon.jsx';
import MonthlyStatement from './MonthlyStatement.jsx';
import { formatCurrency, getTotals, roundCurrency } from '../utils/calculations.js';
import { getMonthlySummaries, groupTransactionsByDate } from '../utils/dateTracking.js';

export default function FinancialReports({
  transactions,
  filteredTransactions,
  openingBalance,
  onAdd,
  onClearFilters,
}) {
  // No transactions at all yet.
  if (transactions.length === 0) {
    return (
      <>
      <div className="empty-state">
        <span className="empty-state__icon">
          <Icon name="bars" size={26} />
        </span>
        <p className="empty-state__title">No transaction data yet.</p>
        <p className="empty-state__text">
          Add your first transaction to see insights.
        </p>
        <button type="button" className="btn btn--primary" onClick={onAdd}>
          <Icon name="plus" size={18} />
          Add Transaction
        </button>
      </div>
      <MonthlyStatement transactions={transactions} openingBalance={openingBalance} />
    </>
  );
  }

  const totals = getTotals(filteredTransactions);
  const netSavings = roundCurrency(totals.totalIncome - totals.totalExpenses);
  const dayGroups = groupTransactionsByDate(filteredTransactions);
  const months = getMonthlySummaries(filteredTransactions);

  return (
    <div className="report">
      {filteredTransactions.length === 0 ? (
        <div className="empty-state empty-state--compact">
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
      ) : (
        <>
          <div className="report-summary" aria-label="Report totals">
            <div className="report-tile report-tile--income">
              <p className="report-tile__label">Total income</p>
              <p className="report-tile__value">{formatCurrency(totals.totalIncome)}</p>
            </div>
            <div className="report-tile report-tile--expense">
              <p className="report-tile__label">Total expenses</p>
              <p className="report-tile__value">{formatCurrency(totals.totalExpenses)}</p>
            </div>
            <div className={`report-tile report-tile--net ${netSavings < 0 ? 'is-negative' : ''}`}>
              <p className="report-tile__label">Net savings</p>
              <p className="report-tile__value">
                {netSavings < 0 ? '−' : ''}
                {formatCurrency(Math.abs(netSavings))}
              </p>
            </div>
          </div>

          {/* Day-by-day breakdown, newest date first */}
          <section className="report-section" aria-label="Daily breakdown">
            <h3 className="report-section__title">Daily breakdown</h3>
            <p className="report-section__sub">
              {dayGroups.length} {dayGroups.length === 1 ? 'day' : 'days'} with transactions
            </p>

            <div className="report-table-wrap">
              <table className="report-table">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col" className="num">
                      Entries
                    </th>
                    <th scope="col" className="num">
                      Received
                    </th>
                    <th scope="col" className="num">
                      Spent
                    </th>
                    <th scope="col" className="num">
                      Net change
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dayGroups.map((group) => {
                    const { income, expenses, net } = group.totals;
                    return (
                      <tr key={group.date}>
                        <td>{group.label}</td>
                        <td className="num">{group.transactions.length}</td>
                        <td className="num report-income">
                          {income > 0 ? '+' : ''}
                          {formatCurrency(income)}
                        </td>
                        <td className="num report-expense">
                          {expenses > 0 ? '−' : ''}
                          {formatCurrency(expenses)}
                        </td>
                        <td
                          className={`num report-net ${
                            net > 0 ? 'report-income' : net < 0 ? 'report-expense' : ''
                          }`}
                        >
                          {net > 0 ? '+' : net < 0 ? '−' : ''}
                          {formatCurrency(Math.abs(net))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Monthly income and expense comparison, newest month first */}
          <section className="report-section" aria-label="Monthly summary">
            <h3 className="report-section__title">Monthly summary</h3>
            <p className="report-section__sub">Income and expenses for each month</p>

            <div className="report-month-list">
              {months.map((month) => {
                const maxValue = Math.max(month.income, month.expenses, 1);
                const incomeWidth = Math.round((month.income / maxValue) * 100);
                const expenseWidth = Math.round((month.expenses / maxValue) * 100);

                return (
                  <article key={month.key} className="report-month">
                    <div className="report-month__head">
                      <h4 className="report-month__title">{month.label}</h4>
                      <p className={`report-month__net ${month.net < 0 ? 'is-negative' : ''}`}>
                        Net savings:{' '}
                        <strong>
                          {month.net < 0 ? '−' : ''}
                          {formatCurrency(Math.abs(month.net))}
                        </strong>
                      </p>
                    </div>

                    <div className="report-bar-row report-bar-row--income">
                      <span className="report-bar-row__label">Income</span>
                      <span className="report-bar">
                        <span
                          className="report-bar__fill report-bar__fill--income"
                          style={{ width: `${incomeWidth}%` }}
                        />
                      </span>
                      <span className="report-bar-row__value">{formatCurrency(month.income)}</span>
                    </div>

                    <div className="report-bar-row report-bar-row--expense">
                      <span className="report-bar-row__label">Expenses</span>
                      <span className="report-bar">
                        <span
                          className="report-bar__fill report-bar__fill--expense"
                          style={{ width: `${expenseWidth}%` }}
                        />
                      </span>
                      <span className="report-bar-row__value">
                        {formatCurrency(month.expenses)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
      <MonthlyStatement transactions={transactions} openingBalance={openingBalance} />
    </div>
  );
}
