// FinTrack – financial calculation helpers.
// Every number shown on the dashboard comes from these functions,
// so the summary cards and charts always match the real transactions.

// Round to 2 decimal places to avoid floating point noise (for example 0.1 + 0.2).
export function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

// Format a number as Indian Rupees, for example 65000 -> "₹65,000".
export function formatCurrency(value) {
  const amount = Number.isFinite(Number(value)) ? Number(value) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Short currency label for chart axes, for example 65000 -> "₹65k", 250000 -> "₹2.5L".
export function formatCompactCurrency(value) {
  const amount = Number(value) || 0;
  const absolute = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (absolute >= 10000000) return `${sign}₹${(absolute / 10000000).toFixed(1)}Cr`;
  if (absolute >= 100000) return `${sign}₹${(absolute / 100000).toFixed(1)}L`;
  if (absolute >= 1000) return `${sign}₹${Math.round(absolute / 1000)}k`;
  return `${sign}₹${roundCurrency(absolute)}`;
}

// Turn a "YYYY-MM-DD" string into a local Date object.
// Returns null when the string is missing or not a real calendar date.
export function parseDate(dateString) {
  if (typeof dateString !== 'string') return null;

  const parts = dateString.split('-');
  if (parts.length !== 3) return null;

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;

  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return null;

  // Reject dates that rolled over, like 2026-02-31 -> 3 March.
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

// Convert a Date object to the "YYYY-MM-DD" format used by <input type="date">.
export function toDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Format a "YYYY-MM-DD" string for display, for example "27 Dec 2026".
export function formatDate(dateString) {
  const date = parseDate(dateString);
  if (!date) return '—';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Total income, total expenses and lifetime balance.
// Formula: Current Balance = Opening Balance + Total Income - Total Expenses
// The opening balance is money the user already owns, so it is never part of
// the total income figure.
export function getTotals(transactions = [], openingBalance = 0) {
  let totalIncome = 0;
  let totalExpenses = 0;

  transactions.forEach((transaction) => {
    if (transaction.type === 'income') totalIncome += transaction.amount;
    else totalExpenses += transaction.amount;
  });

  totalIncome = roundCurrency(totalIncome);
  totalExpenses = roundCurrency(totalExpenses);

  const openingNumber = Number(openingBalance);
  const opening = Number.isFinite(openingNumber)
    ? roundCurrency(Math.max(0, openingNumber))
    : 0;

  return {
    totalIncome,
    totalExpenses,
    openingBalance: opening,
    currentBalance: roundCurrency(opening + totalIncome - totalExpenses),
  };
}

// Income and expenses for one calendar month (default: the current month).
// Formula: Monthly Savings = Monthly Income - Monthly Expenses
export function getMonthlyTotals(transactions = [], referenceDate = new Date()) {
  const monthlyTransactions = transactions.filter((transaction) => {
    const date = parseDate(transaction.date);
    if (!date) return false;
    return (
      date.getFullYear() === referenceDate.getFullYear() &&
      date.getMonth() === referenceDate.getMonth()
    );
  });

  const { totalIncome, totalExpenses } = getTotals(monthlyTransactions);

  return {
    monthlyIncome: totalIncome,
    monthlyExpenses: totalExpenses,
    monthlySavings: roundCurrency(totalIncome - totalExpenses),
  };
}

// Expense totals grouped by category, largest first.
// Income transactions are excluded on purpose.
export function getCategoryBreakdown(transactions = []) {
  const totalsByCategory = new Map();

  transactions.forEach((transaction) => {
    if (transaction.type !== 'expense') return;
    const current = totalsByCategory.get(transaction.category) || 0;
    totalsByCategory.set(transaction.category, roundCurrency(current + transaction.amount));
  });

  return Array.from(totalsByCategory, ([category, amount]) => ({ category, amount })).sort(
    (a, b) => b.amount - a.amount
  );
}

// Income and expense totals for each of the last N months (default: 6).
// Always returns every month in order, even months without transactions (value 0).
export function getMonthlySeries(transactions = [], monthCount = 6, referenceDate = new Date()) {
  const months = [];

  for (let offset = monthCount - 1; offset >= 0; offset -= 1) {
    const monthDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - offset, 1);
    months.push({
      key: `${monthDate.getFullYear()}-${monthDate.getMonth()}`,
      label: `${monthDate.toLocaleDateString('en-IN', { month: 'short' })} ${String(
        monthDate.getFullYear()
      ).slice(2)}`,
      income: 0,
      expense: 0,
    });
  }

  const monthByKey = new Map(months.map((month) => [month.key, month]));

  transactions.forEach((transaction) => {
    const date = parseDate(transaction.date);
    if (!date) return;

    const month = monthByKey.get(`${date.getFullYear()}-${date.getMonth()}`);
    if (!month) return;

    if (transaction.type === 'income') {
      month.income = roundCurrency(month.income + transaction.amount);
    } else {
      month.expense = roundCurrency(month.expense + transaction.amount);
    }
  });

  return months;
}

// "YYYY-MM" key for a local date, used to save one budget per month.
export function getMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// Readable month label for a "YYYY-MM" key, for example "December 2026".
export function formatMonthLabel(monthKey) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(monthKey || ''));
  if (!match) return '';
  const month = Number(match[2]);
  if (month < 1 || month > 12) return '';
  const date = new Date(Number(match[1]), month - 1, 1);
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

// Total expenses for one month ("YYYY-MM").
// Only expense transactions count. Income and the opening balance are excluded.
export function getMonthlyExpenseTotal(transactions = [], monthKey = '') {
  const total = transactions.reduce((sum, transaction) => {
    if (transaction.type !== 'expense') return sum;
    if (typeof transaction.date !== 'string') return sum;
    if (transaction.date.slice(0, 7) !== monthKey) return sum;
    return sum + transaction.amount;
  }, 0);
  return roundCurrency(total);
}

// Monthly budget figures for one month.
// Formula: Remaining Budget = Monthly Budget - Monthly Expenses
// status: 'none' (no budget set), 'ok', 'warning' (80% or more used)
// or 'over' (expenses are above the budget).
export function getBudgetSummary(transactions = [], monthKey = '', budgetValue = 0) {
  const budgetNumber = Number(budgetValue);
  const budget =
    Number.isFinite(budgetNumber) && budgetNumber > 0 ? roundCurrency(budgetNumber) : 0;
  const spent = getMonthlyExpenseTotal(transactions, monthKey);

  if (budget === 0) {
    return { budget: 0, spent, remaining: 0, percent: 0, status: 'none' };
  }

  const remaining = roundCurrency(budget - spent);
  const percent = roundCurrency((spent / budget) * 100);

  let status = 'ok';
  if (spent > budget) status = 'over';
  else if (percent >= 80) status = 'warning';

  return { budget, spent, remaining, percent, status };
}

// Sort a copy of the list by transaction date.
// order: 'newest' (default) or 'oldest'. Ties fall back to creation time.
export function sortTransactionsByDate(transactions = [], order = 'newest') {
  const direction = order === 'oldest' ? 1 : -1;

  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -direction : direction;

    const createdA = a.createdAt || '';
    const createdB = b.createdAt || '';
    if (createdA !== createdB) return createdA < createdB ? direction : -direction;
    return 0;
  });
}
