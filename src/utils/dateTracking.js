// FinTrack – date-wise tracking helpers.
// Dates are stored as "YYYY-MM-DD" strings, so every comparison and group
// works on the same text value. This avoids timezone date shifts.

import { parseDate, roundCurrency, toDateInputValue } from './calculations.js';

// Quick date filters shown on the Transactions page.
export const DATE_PRESETS = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'specific', label: 'Specific date' },
  { id: 'custom', label: 'Custom range' },
];

// Move a local Date by a number of days.
function shiftDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

// Turn a filter preset into an inclusive date range: { from, to }.
// An empty string means "no limit on that side".
export function getDateRangeBounds(preset, filters = {}, referenceDate = new Date()) {
  const today = toDateInputValue(referenceDate);

  switch (preset) {
    case 'today':
      return { from: today, to: today };

    case 'yesterday': {
      const yesterday = toDateInputValue(shiftDays(referenceDate, -1));
      return { from: yesterday, to: yesterday };
    }

    case 'week': {
      // Week runs from Monday to Sunday.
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

    case 'specific': {
      const day = filters.specificDate || '';
      return { from: day, to: day };
    }

    case 'custom':
      return { from: filters.fromDate || '', to: filters.toDate || '' };

    default:
      return { from: '', to: '' };
  }
}

// True when the "YYYY-MM-DD" date falls inside the range (both ends included).
export function isWithinDateRange(dateString, bounds) {
  if (!dateString) return false;
  if (bounds.from && dateString < bounds.from) return false;
  if (bounds.to && dateString > bounds.to) return false;
  return true;
}

// Chronological order: date first (oldest first), then the time it was added.
export function compareChronologically(a, b) {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;

  const createdA = a.createdAt || '';
  const createdB = b.createdAt || '';
  if (createdA !== createdB) return createdA < createdB ? -1 : 1;

  return String(a.id || '').localeCompare(String(b.id || ''));
}

// Running Balance = Opening Balance + Cumulative Income - Cumulative Expenses
// The opening balance is treated as effective before the first transaction.
// Returns a copy of the list in chronological order, each row with its balance.
export function addRunningBalances(transactions = [], openingBalance = 0) {
  const openingNumber = Number(openingBalance);
  let balance = roundCurrency(
    Number.isFinite(openingNumber) ? Math.max(0, openingNumber) : 0
  );

  return [...transactions].sort(compareChronologically).map((transaction) => {
    if (transaction.type === 'income') balance = roundCurrency(balance + transaction.amount);
    else balance = roundCurrency(balance - transaction.amount);
    return { ...transaction, runningBalance: balance };
  });
}

// Readable date heading, for example "Sunday, 27 December 2026".
export function formatLongDate(dateString) {
  const date = parseDate(dateString);
  if (!date) return dateString || '—';
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// Short label used next to the date heading: "Today", "Yesterday" or "".
export function getRelativeDayLabel(dateString, referenceDate = new Date()) {
  const today = toDateInputValue(referenceDate);
  const yesterday = toDateInputValue(shiftDays(referenceDate, -1));
  if (dateString === today) return 'Today';
  if (dateString === yesterday) return 'Yesterday';
  return '';
}

// Local time (HH:MM) from the createdAt timestamp, or "" when it is missing.
export function formatCreatedTime(createdAt) {
  if (!createdAt) return '';
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// Group transactions by their date. Groups are sorted newest date first;
// rows inside a day stay in chronological order (oldest first).
// balanceById (optional Map id -> running balance) adds each row's balance.
export function groupTransactionsByDate(transactions = [], balanceById = null) {
  const rows = [...transactions].sort(compareChronologically).map((transaction) => ({
    ...transaction,
    runningBalance: balanceById ? balanceById.get(transaction.id) : undefined,
  }));

  const byDate = new Map();
  rows.forEach((row) => {
    if (!byDate.has(row.date)) byDate.set(row.date, []);
    byDate.get(row.date).push(row);
  });

  return Array.from(byDate.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, items]) => {
      let income = 0;
      let expenses = 0;

      items.forEach((item) => {
        if (item.type === 'income') income += item.amount;
        else expenses += item.amount;
      });

      income = roundCurrency(income);
      expenses = roundCurrency(expenses);

      return {
        date,
        label: formatLongDate(date),
        transactions: items,
        totals: {
          income,
          expenses,
          // Daily Net Change = Daily Income - Daily Expenses
          net: roundCurrency(income - expenses),
        },
      };
    });
}

// Monthly summaries, newest month first.
// Each item: { key: "YYYY-MM", label, income, expenses, net, count }.
export function getMonthlySummaries(transactions = []) {
  const byMonth = new Map();

  transactions.forEach((transaction) => {
    const date = parseDate(transaction.date);
    if (!date) return;

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const entry = byMonth.get(key) || {
      key,
      label: date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      income: 0,
      expenses: 0,
      count: 0,
    };

    if (transaction.type === 'income') entry.income = roundCurrency(entry.income + transaction.amount);
    else entry.expenses = roundCurrency(entry.expenses + transaction.amount);

    entry.count += 1;
    byMonth.set(key, entry);
  });

  return Array.from(byMonth.values())
    .sort((a, b) => (a.key < b.key ? 1 : -1))
    .map((month) => ({ ...month, net: roundCurrency(month.income - month.expenses) }));
}
