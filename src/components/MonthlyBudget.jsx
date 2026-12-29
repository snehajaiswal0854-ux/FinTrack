// FinTrack – monthly budget panel on the dashboard.
// One spending limit is saved per month (LocalStorage key fintrack-budgets).
// Only expense transactions count towards the budget. Income and the
// opening balance are never included.
// Formula: Remaining Budget = Monthly Budget - Monthly Expenses

import { useEffect, useMemo, useState } from 'react';
import { useExpenses } from '../context/ExpenseContext.jsx';
import Icon from './Icon.jsx';
import {
  formatCurrency,
  formatMonthLabel,
  getBudgetSummary,
  getMonthKey,
} from '../utils/calculations.js';

// Check the typed budget. Returns an error message, or an empty string when valid.
function validateBudget(amountText) {
  const text = String(amountText).trim();
  const amountNumber = Number(text);

  if (text === '') {
    return 'Please enter a monthly budget.';
  }
  if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
    return 'Budget must be a positive number.';
  }
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return 'Amount can have up to 2 decimal places.';
  }
  if (amountNumber > 999999999) {
    return 'Amount is too large.';
  }
  return '';
}

export default function MonthlyBudget() {
  const { transactions, budgets, setMonthlyBudget, notify } = useExpenses();

  // The panel opens on the current month. The user can pick another month.
  const [monthKey, setMonthKey] = useState(() => getMonthKey());
  const savedBudget = Number(budgets[monthKey]) > 0 ? Number(budgets[monthKey]) : 0;
  const [amount, setAmount] = useState(() => (savedBudget > 0 ? String(savedBudget) : ''));
  const [error, setError] = useState('');

  // Fill the field with the saved budget of the selected month.
  useEffect(() => {
    const value = Number(budgets[monthKey]) > 0 ? Number(budgets[monthKey]) : 0;
    setAmount(value > 0 ? String(value) : '');
    setError('');
  }, [monthKey, budgets]);

  // Only expenses in the selected month are counted here.
  const summary = useMemo(
    () => getBudgetSummary(transactions, monthKey, savedBudget),
    [transactions, monthKey, savedBudget]
  );

  const monthLabel = formatMonthLabel(monthKey) || monthKey;
  const hasBudget = summary.status !== 'none';
  const percent = summary.percent;
  const fillPercent = Math.min(100, Math.max(0, percent));
  const isOver = summary.status === 'over';

  let statusText = '';
  if (summary.status === 'over') {
    statusText = `You are over budget by ${formatCurrency(Math.abs(summary.remaining))}.`;
  } else if (summary.status === 'warning') {
    statusText =
      summary.remaining > 0
        ? `You are close to your budget. ${formatCurrency(summary.remaining)} left.`
        : 'You have used your full budget for this month.';
  } else if (summary.status === 'ok') {
    statusText = `${Math.round(percent)}% of your budget used.`;
  }

  const handleMonthChange = (event) => {
    const nextMonth = event.target.value;
    if (nextMonth) setMonthKey(nextMonth);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationError = validateBudget(amount);

    if (validationError) {
      setError(validationError);
      notify('Please fix the highlighted field before saving.', 'error');
      return;
    }

    setMonthlyBudget(monthKey, Number(String(amount).trim()));
  };

  return (
    <section
      className={`panel budget-panel section-gap budget-panel--${summary.status}`}
      aria-label="Monthly budget"
    >
      <header className="panel__head budget-panel__head">
        <div>
          <h2 className="panel__title">Monthly Budget</h2>
          <p className="panel__subtitle">Spending limit for {monthLabel}</p>
        </div>
        <div className="budget-panel__month-wrap">
          <label className="field__label" htmlFor="budget-month">
            Month
          </label>
          <input
            id="budget-month"
            className="input budget-panel__month"
            type="month"
            value={monthKey}
            onChange={handleMonthChange}
          />
        </div>
      </header>

      <div className="budget-stats">
        <div className="budget-stat">
          <p className="budget-stat__label">Monthly Budget</p>
          <p className="budget-stat__value">
            {hasBudget ? formatCurrency(summary.budget) : 'Not set'}
          </p>
          <p className="budget-stat__hint">{monthLabel}</p>
        </div>

        <div className="budget-stat">
          <p className="budget-stat__label">Spent So Far</p>
          <p className="budget-stat__value">{formatCurrency(summary.spent)}</p>
          <p className="budget-stat__hint">Expenses only</p>
        </div>

        <div className="budget-stat">
          <p className="budget-stat__label">Remaining</p>
          <p
            className={`budget-stat__value ${isOver ? 'is-negative' : ''}`}
            id="budget-remaining"
          >
            {hasBudget
              ? `${isOver ? '−' : ''}${formatCurrency(Math.abs(summary.remaining))}`
              : '—'}
          </p>
          <p className="budget-stat__hint">
            {hasBudget ? 'Budget − expenses' : 'Set a budget to see this'}
          </p>
        </div>
      </div>

      <div className="budget-progress">
        <div className="budget-progress__meta">
          <span>
            {hasBudget ? `${Math.round(percent)}% used` : 'No budget set for this month'}
          </span>
          {hasBudget && (
            <span>{formatCurrency(summary.spent)} of {formatCurrency(summary.budget)}</span>
          )}
        </div>
        <div
          className="budget-progress__track"
          role="progressbar"
          aria-label="Budget used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(fillPercent)}
        >
          <span
            className={`budget-progress__fill budget-progress__fill--${summary.status}`}
            style={{ width: `${fillPercent}%` }}
          />
        </div>
      </div>

      {hasBudget && (
        <p className={`budget-alert budget-alert--${summary.status}`} role="status">
          <Icon name={summary.status === 'ok' ? 'check' : 'alert'} size={16} />
          {statusText}
        </p>
      )}

      {!hasBudget && (
        <p className="budget-hint">
          Enter a monthly spending limit for {monthLabel} and save it. Expenses in this month
          will then count towards it.
        </p>
      )}

      <form className="budget-form" onSubmit={handleSubmit} noValidate>
        <div className="field budget-form__field">
          <label className="field__label" htmlFor="budget-amount">
            Monthly spending limit (₹) <span className="field__required">*</span>
          </label>
          <input
            id="budget-amount"
            name="monthlyBudget"
            className={`input ${error ? 'input--error' : ''}`}
            type="number"
            inputMode="decimal"
            min="1"
            step="0.01"
            placeholder="e.g. 20000"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'budget-amount-error' : undefined}
          />
          {error && (
            <p className="form__error" id="budget-amount-error">
              {error}
            </p>
          )}
        </div>
        <button type="submit" className="btn btn--primary" id="save-budget-btn">
          <Icon name="check" size={17} />
          Save Budget
        </button>
      </form>
    </section>
  );
}
