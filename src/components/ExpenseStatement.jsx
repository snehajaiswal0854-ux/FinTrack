// FinTrack – expense statement for any user-selected date range.
// Supports monthly selection, custom date ranges and quick filters.
// Shows expense summary, category breakdown, date-wise transactions and PDF download.

import { useState, useMemo } from 'react';
import { useExpenses } from '../context/ExpenseContext.jsx';
import Icon from './Icon.jsx';
import { formatCurrency, roundCurrency, parseDate, toDateInputValue, formatDate } from '../utils/calculations.js';
import { isWithinDateRange } from '../utils/dateTracking.js';
import { downloadExpenseStatement } from '../utils/expenseStatement.js';

const QUICK_FILTERS = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'last2', label: 'Last 2 days' },
  { id: 'last7', label: 'Last 7 days' },
  { id: 'last30', label: 'Last 30 days' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
];

function shiftDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function monthBounds(monthKey) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(monthKey || ''));
  if (!match) return { from: '', to: '' };
  const year = Number(match[1]);
  const month = Number(match[2]);
  const first = new Date(year, month - 1, 1);
  const last = new Date(year, month, 0);
  return { from: toDateInputValue(first), to: toDateInputValue(last) };
}

function quickBounds(id, referenceDate = new Date()) {
  const today = toDateInputValue(referenceDate);
  switch (id) {
    case 'today':
      return { from: today, to: today };
    case 'yesterday': {
      const y = toDateInputValue(shiftDays(referenceDate, -1));
      return { from: y, to: y };
    }
    case 'last2': {
      const from = toDateInputValue(shiftDays(referenceDate, -1));
      return { from, to: today };
    }
    case 'last7': {
      const from = toDateInputValue(shiftDays(referenceDate, -6));
      return { from, to: today };
    }
    case 'last30': {
      const from = toDateInputValue(shiftDays(referenceDate, -29));
      return { from, to: today };
    }
    case 'week': {
      const offsetFromMonday = (referenceDate.getDay() + 6) % 7;
      const monday = shiftDays(referenceDate, -offsetFromMonday);
      const sunday = shiftDays(monday, 6);
      return { from: toDateInputValue(monday), to: toDateInputValue(sunday) };
    }
    case 'month': {
      const firstDay = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);
      const lastDay = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 0);
      return { from: toDateInputValue(firstDay), to: toDateInputValue(lastDay) };
    }
    default:
      return { from: '', to: '' };
  }
}

export default function ExpenseStatement({ transactions }) {
  const { notify } = useExpenses();
  const [mode, setMode] = useState('month'); // 'month' | 'custom'
  const [monthKey, setMonthKey] = useState(() => toDateInputValue(new Date()).slice(0, 7));
  const [fromDate, setFromDate] = useState(() => toDateInputValue(new Date()));
  const [toDate, setToDate] = useState(() => toDateInputValue(new Date()));
  const [activeQuick, setActiveQuick] = useState('');

  // Effective date range.
  const range = useMemo(() => {
    if (mode === 'month') return monthBounds(monthKey);
    return { from: fromDate, to: toDate };
  }, [mode, monthKey, fromDate, toDate]);

  const expensesInRange = useMemo(() => {
    return (transactions || []).filter((t) => {
      if (t.type !== 'expense') return false;
      return isWithinDateRange(t.date, range);
    });
  }, [transactions, range]);

  const totalExpenses = useMemo(
    () => roundCurrency(expensesInRange.reduce((s, t) => s + (Number(t.amount) || 0), 0)),
    [expensesInRange]
  );

  const daysInPeriod = useMemo(() => {
    const from = parseDate(range.from);
    const to = parseDate(range.to);
    if (!from || !to || from > to) return 0;
    return Math.round((to - from) / (1000 * 60 * 60 * 24)) + 1;
  }, [range]);

  const avgDaily = useMemo(
    () => (daysInPeriod > 0 ? roundCurrency(totalExpenses / daysInPeriod) : 0),
    [totalExpenses, daysInPeriod]
  );

  const highestExpense = useMemo(() => {
    if (expensesInRange.length === 0) return null;
    return expensesInRange.reduce((max, t) => (Number(t.amount) > Number(max.amount) ? t : max), expensesInRange[0]);
  }, [expensesInRange]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map();
    expensesInRange.forEach((t) => {
      const cur = map.get(t.category) || { category: t.category, total: 0, count: 0 };
      cur.total = roundCurrency(cur.total + (Number(t.amount) || 0));
      cur.count += 1;
      map.set(t.category, cur);
    });
    return Array.from(map.values())
      .map((c) => ({
        ...c,
        percentage: totalExpenses > 0 ? roundCurrency((c.total / totalExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [expensesInRange, totalExpenses]);

  const highestCategory = useMemo(() => {
    if (categoryBreakdown.length === 0) return null;
    return categoryBreakdown[0];
  }, [categoryBreakdown]);

  const dailyTotals = useMemo(() => {
    const map = new Map();
    expensesInRange.forEach((t) => {
      const cur = map.get(t.date) || 0;
      map.set(t.date, roundCurrency(cur + (Number(t.amount) || 0)));
    });
    return Array.from(map.entries())
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([date, total]) => ({ date, total }));
  }, [expensesInRange]);

  const groupedByDate = useMemo(() => {
    const map = new Map();
    [...expensesInRange].sort((a, b) => (a.date < b.date ? -1 : 1)).forEach((t) => {
      if (!map.has(t.date)) map.set(t.date, []);
      map.get(t.date).push(t);
    });
    return Array.from(map.entries())
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([date, items]) => ({ date, items, total: roundCurrency(items.reduce((s, t) => s + (Number(t.amount) || 0), 0)) }));
  }, [expensesInRange]);

  const handleQuick = (id) => {
    const b = quickBounds(id);
    setMode('custom');
    setFromDate(b.from);
    setToDate(b.to);
    setActiveQuick(id);
  };

  const handleDownload = () => {
    if (!range.from || !range.to) {
      notify('Please select a valid date range.', 'error');
      return;
    }
    if (range.from > range.to) {
      notify('From date must be before To date.', 'error');
      return;
    }
    try {
      downloadExpenseStatement({
        transactions: transactions || [],
        fromDate: range.from,
        toDate: range.to,
      });
      notify(`Expense statement for ${range.from} to ${range.to} downloaded.`);
    } catch (error) {
      console.warn('FinTrack: could not create the expense statement.', error);
      notify('Could not create the expense statement.', 'error');
    }
  };

  const periodLabel = range.from && range.to ? `${range.from} to ${range.to}` : 'No range selected';

  return (
    <section className="panel section-gap" aria-label="Expense statement">
      <header className="panel__head">
        <div>
          <h2 className="panel__title">Expense Statement</h2>
          <p className="panel__subtitle">
            Generate an expense statement for a selected month or custom date range.
          </p>
        </div>
      </header>

      {/* Quick filters */}
      <div className="statement-quick-filters" role="group" aria-label="Quick date filters">
        {QUICK_FILTERS.map((q) => (
          <button
            key={q.id}
            type="button"
            className={`btn btn--ghost btn--sm ${activeQuick === q.id ? 'is-active' : ''}`}
            onClick={() => handleQuick(q.id)}
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* Mode selector */}
      <div className="statement-mode" role="tablist" aria-label="Period selection mode">
        <button
          type="button"
          className={`statement-mode__btn ${mode === 'month' ? 'is-active' : ''}`}
          onClick={() => { setMode('month'); setActiveQuick(''); }}
        >
          Monthly
        </button>
        <button
          type="button"
          className={`statement-mode__btn ${mode === 'custom' ? 'is-active' : ''}`}
          onClick={() => { setMode('custom'); setActiveQuick(''); }}
        >
          Custom range
        </button>
      </div>

      {/* Period inputs */}
      <div className="statement-controls">
        {mode === 'month' ? (
          <div className="field">
            <label className="field__label" htmlFor="expense-month">Month and year</label>
            <input
              id="expense-month"
              className="input"
              type="month"
              value={monthKey}
              onChange={(e) => setMonthKey(e.target.value)}
            />
          </div>
        ) : (
          <>
            <div className="field">
              <label className="field__label" htmlFor="expense-from">From date</label>
              <input
                id="expense-from"
                className="input"
                type="date"
                value={fromDate}
                onChange={(e) => { setFromDate(e.target.value); setActiveQuick(''); }}
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="expense-to">To date</label>
              <input
                id="expense-to"
                className="input"
                type="date"
                value={toDate}
                onChange={(e) => { setToDate(e.target.value); setActiveQuick(''); }}
              />
            </div>
          </>
        )}
        <button
          type="button"
          className="btn btn--primary"
          id="download-expense-statement-btn"
          onClick={handleDownload}
        >
          <Icon name="download" size={17} />
          Download Expense Statement
        </button>
      </div>

      <p className="statement-period-label">Period: {periodLabel}</p>

      {/* Summary */}
      <div className="report-summary" aria-label="Expense summary">
        <div className="report-tile report-tile--expense">
          <p className="report-tile__label">Total expenses</p>
          <p className="report-tile__value">{formatCurrency(totalExpenses)}</p>
        </div>
        <div className="report-tile">
          <p className="report-tile__label">Transactions</p>
          <p className="report-tile__value">{expensesInRange.length}</p>
        </div>
        <div className="report-tile">
          <p className="report-tile__label">Avg. daily spending</p>
          <p className="report-tile__value">{formatCurrency(avgDaily)}</p>
        </div>
        <div className="report-tile">
          <p className="report-tile__label">Days in period</p>
          <p className="report-tile__value">{daysInPeriod}</p>
        </div>
        <div className="report-tile">
          <p className="report-tile__label">Highest category</p>
          <p className="report-tile__value">{highestCategory ? highestCategory.category : '—'}</p>
        </div>
        <div className="report-tile">
          <p className="report-tile__label">Highest expense</p>
          <p className="report-tile__value">
            {highestExpense ? formatCurrency(highestExpense.amount) : '—'}
          </p>
        </div>
      </div>

      {/* Category breakdown */}
      <section className="report-section" aria-label="Category-wise spending">
        <h3 className="report-section__title">Category-wise Spending</h3>
        {categoryBreakdown.length === 0 ? (
          <p className="report-section__sub">No expenses in this period.</p>
        ) : (
          <>
            <div className="category-bars">
              {categoryBreakdown.map((c) => (
                <div key={c.category} className="category-bar-row">
                  <span className="category-bar-row__label">{c.category}</span>
                  <span className="category-bar">
                    <span className="category-bar__fill" style={{ width: `${c.percentage}%` }} />
                  </span>
                  <span className="category-bar-row__value">
                    {formatCurrency(c.total)} ({c.percentage}%)
                  </span>
                  <span className="category-bar-row__count">{c.count} tx</span>
                </div>
              ))}
            </div>
            <div className="report-table-wrap" style={{ marginTop: 12 }}>
              <table className="report-table">
                <thead>
                  <tr>
                    <th scope="col">Category</th>
                    <th scope="col" className="num">Transactions</th>
                    <th scope="col" className="num">Total</th>
                    <th scope="col" className="num">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryBreakdown.map((c) => (
                    <tr key={c.category}>
                      <td>{c.category}</td>
                      <td className="num">{c.count}</td>
                      <td className="num">{formatCurrency(c.total)}</td>
                      <td className="num">{c.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Daily spending totals */}
      {dailyTotals.length > 0 && (
        <section className="report-section" aria-label="Daily spending totals">
          <h3 className="report-section__title">Daily Spending Totals</h3>
          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col" className="num">Total spent</th>
                </tr>
              </thead>
              <tbody>
                {dailyTotals.map((d) => (
                  <tr key={d.date}>
                    <td>{formatDate(d.date)}</td>
                    <td className="num">{formatCurrency(d.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Date-wise transactions */}
      <section className="report-section" aria-label="Expense transactions">
        <h3 className="report-section__title">Expense Transactions</h3>
        {groupedByDate.length === 0 ? (
          <p className="report-section__sub">No expense transactions in this period.</p>
        ) : (
          groupedByDate.map((group) => (
            <div key={group.date} className="expense-day-group">
              <div className="expense-day-group__head">
                <span className="expense-day-group__date">{group.date}</span>
                <span className="expense-day-group__total">Total: {formatCurrency(group.total)}</span>
              </div>
              <div className="report-table-wrap">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th scope="col">Title</th>
                      <th scope="col">Category</th>
                      <th scope="col">Description</th>
                      <th scope="col" className="num">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.items.map((t) => (
                      <tr key={t.id}>
                        <td>{t.title}</td>
                        <td>{t.category}</td>
                        <td>{t.description || '—'}</td>
                        <td className="num">{formatCurrency(t.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </section>
    </section>
  );
}
