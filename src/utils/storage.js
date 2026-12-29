// FinTrack – LocalStorage helpers, backup and restore.
// Transactions are saved as a JSON string under one key.
// The Opening Balance lives under its own key.
// If stored data is unreadable, a raw copy is kept under a recovery key
// so user records are never thrown away.

import { parseDate, roundCurrency } from './calculations.js';

const STORAGE_KEY = 'fintrack-transactions';
const OPENING_BALANCE_KEY = 'fintrack-opening-balance';
const BUDGETS_KEY = 'fintrack-budgets';
const TRANSACTIONS_RECOVERY_KEY = 'fintrack-recovery-transactions';
const OPENING_BALANCE_RECOVERY_KEY = 'fintrack-recovery-opening-balance';
const BUDGETS_RECOVERY_KEY = 'fintrack-recovery-budgets';

// Backup file details. The version number lets future updates read old files.
export const BACKUP_FORMAT = 'fintrack-backup';
export const BACKUP_VERSION = 1;

// Check that a stored item has the shape of a real transaction.
// This protects the app from broken or hand-edited LocalStorage data.
function isValidStoredTransaction(item) {
  if (!item || typeof item !== 'object') return false;
  if (typeof item.id !== 'string' || item.id.length === 0) return false;
  if (typeof item.title !== 'string' || item.title.trim().length === 0) return false;
  if (typeof item.amount !== 'number' || !Number.isFinite(item.amount) || item.amount <= 0) return false;
  if (item.type !== 'income' && item.type !== 'expense') return false;
  if (typeof item.category !== 'string' || item.category.length === 0) return false;
  if (typeof item.date !== 'string' || !parseDate(item.date)) return false;
  return true;
}

// The old demo records used ids like "sample-1". Drop them on load so the
// cleanup reaches browsers that already saved them, while every real
// user-created record (random id) stays untouched.
function isDemoTransaction(item) {
  return typeof item.id === 'string' && item.id.startsWith('sample-');
}

// Keep only the fields the app uses, with safe defaults for optional ones.
function normalizeTransaction(item) {
  return {
    id: item.id,
    title: item.title,
    amount: item.amount,
    type: item.type,
    category: item.category,
    date: item.date,
    description: typeof item.description === 'string' ? item.description : '',
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
  };
}

// Remove repeated ids so the same record is never counted twice.
function dropDuplicateIds(transactions) {
  const seenIds = new Set();
  return transactions.filter((item) => {
    if (seenIds.has(item.id)) return false;
    seenIds.add(item.id);
    return true;
  });
}

// Copy unreadable raw text to a recovery key before anything can overwrite it.
// An older recovery copy is kept as it is, so nothing is lost.
function keepRecoveryCopy(key, rawValue) {
  try {
    if (window.localStorage.getItem(key) === null) {
      window.localStorage.setItem(key, rawValue);
    }
  } catch (error) {
    console.warn('FinTrack: could not keep a recovery copy.', error);
  }
}

// Read transactions from LocalStorage.
// Returns { transactions, unreadable }:
//   - transactions: the valid saved list (empty when nothing is saved)
//   - unreadable: true when saved data exists but cannot be used.
//     The app then keeps the stored text untouched on startup.
export function readTransactions() {
  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    if (rawValue === null) return { transactions: [], unreadable: false };

    let parsedValue;
    try {
      parsedValue = JSON.parse(rawValue);
    } catch (error) {
      console.warn('FinTrack: saved transactions are not valid JSON.', error);
      keepRecoveryCopy(TRANSACTIONS_RECOVERY_KEY, rawValue);
      return { transactions: [], unreadable: true };
    }

    if (!Array.isArray(parsedValue)) {
      keepRecoveryCopy(TRANSACTIONS_RECOVERY_KEY, rawValue);
      return { transactions: [], unreadable: true };
    }

    const validItems = parsedValue.filter(isValidStoredTransaction).filter((item) => !isDemoTransaction(item));

    // Saved data had entries, but none could be read: keep the raw text safe.
    if (parsedValue.length > 0 && validItems.length === 0) {
      keepRecoveryCopy(TRANSACTIONS_RECOVERY_KEY, rawValue);
      return { transactions: [], unreadable: true };
    }

    return {
      transactions: dropDuplicateIds(validItems).map(normalizeTransaction),
      unreadable: false,
    };
  } catch (error) {
    // Invalid JSON or blocked storage: handle it safely by treating it as no data.
    console.warn('FinTrack: could not read saved transactions.', error);
    return { transactions: [], unreadable: true };
  }
}

// Read transactions from LocalStorage.
// Returns an array (possibly empty) when saved data exists and is valid,
// or null when no data exists yet or the stored data is invalid.
export function loadTransactions() {
  const { transactions, unreadable } = readTransactions();
  if (unreadable) return null;
  if (window.localStorage.getItem(STORAGE_KEY) === null) return null;
  return transactions;
}

// Write the full transactions array to LocalStorage.
// Returns true when the save worked, false when the browser blocked storage.
export function saveTransactions(transactions) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return true;
  } catch (error) {
    console.warn('FinTrack: could not save transactions.', error);
    return false;
  }
}

// Read the Opening Balance from LocalStorage (its own key).
// Returns { openingBalance, unreadable }.
// Default is ₹0. Unreadable data keeps a recovery copy and is not overwritten
// on startup.
export function readOpeningBalance() {
  try {
    const rawValue = window.localStorage.getItem(OPENING_BALANCE_KEY);
    if (rawValue === null) return { openingBalance: 0, unreadable: false };

    let parsedValue;
    try {
      parsedValue = JSON.parse(rawValue);
    } catch (error) {
      keepRecoveryCopy(OPENING_BALANCE_RECOVERY_KEY, rawValue);
      return { openingBalance: 0, unreadable: true };
    }

    if (parsedValue === null || parsedValue === '') {
      keepRecoveryCopy(OPENING_BALANCE_RECOVERY_KEY, rawValue);
      return { openingBalance: 0, unreadable: true };
    }

    const amount = typeof parsedValue === 'number' ? parsedValue : Number(parsedValue);
    if (!Number.isFinite(amount) || amount < 0) {
      keepRecoveryCopy(OPENING_BALANCE_RECOVERY_KEY, rawValue);
      return { openingBalance: 0, unreadable: true };
    }

    return { openingBalance: roundCurrency(amount), unreadable: false };
  } catch (error) {
    console.warn('FinTrack: could not read the opening balance.', error);
    return { openingBalance: 0, unreadable: true };
  }
}

// Read the Opening Balance as a number, or null when nothing valid is saved.
export function loadOpeningBalance() {
  const { openingBalance, unreadable } = readOpeningBalance();
  if (unreadable) return null;
  if (window.localStorage.getItem(OPENING_BALANCE_KEY) === null) return null;
  return openingBalance;
}

// Write the Opening Balance to LocalStorage under its own key.
// Returns true when the save worked, false when the browser blocked storage.
export function saveOpeningBalance(value) {
  try {
    const amount = Number(value);
    const safeAmount = Number.isFinite(amount) ? Math.max(0, roundCurrency(amount)) : 0;
    window.localStorage.setItem(OPENING_BALANCE_KEY, JSON.stringify(safeAmount));
    return true;
  } catch (error) {
    console.warn('FinTrack: could not save the opening balance.', error);
    return false;
  }
}

// True when the key has the "YYYY-MM" shape used for monthly budgets.
function isValidMonthKey(key) {
  return typeof key === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(key);
}

// Read the monthly budgets from LocalStorage.
// One object maps each month key ("YYYY-MM") to its spending limit.
// Returns { budgets, unreadable }. Unreadable data keeps a recovery copy
// and is not overwritten on startup.
export function readBudgets() {
  try {
    const rawValue = window.localStorage.getItem(BUDGETS_KEY);
    if (rawValue === null) return { budgets: {}, unreadable: false };

    let parsedValue;
    try {
      parsedValue = JSON.parse(rawValue);
    } catch (error) {
      console.warn('FinTrack: saved budgets are not valid JSON.', error);
      keepRecoveryCopy(BUDGETS_RECOVERY_KEY, rawValue);
      return { budgets: {}, unreadable: true };
    }

    if (!parsedValue || typeof parsedValue !== 'object' || Array.isArray(parsedValue)) {
      keepRecoveryCopy(BUDGETS_RECOVERY_KEY, rawValue);
      return { budgets: {}, unreadable: true };
    }

    const budgets = {};
    const entries = Object.entries(parsedValue);
    entries.forEach(([monthKey, value]) => {
      const amount = typeof value === 'number' ? value : NaN;
      if (!isValidMonthKey(monthKey) || !Number.isFinite(amount) || amount <= 0 || amount > 999999999) return;
      budgets[monthKey] = roundCurrency(amount);
    });

    // Saved data had entries, but none could be read: keep the raw text safe.
    if (entries.length > 0 && Object.keys(budgets).length === 0) {
      keepRecoveryCopy(BUDGETS_RECOVERY_KEY, rawValue);
      return { budgets: {}, unreadable: true };
    }

    return { budgets, unreadable: false };
  } catch (error) {
    console.warn('FinTrack: could not read saved budgets.', error);
    return { budgets: {}, unreadable: true };
  }
}

// Write the monthly budgets to LocalStorage.
// Returns true when the save worked, false when the browser blocked storage.
export function saveBudgets(budgets) {
  try {
    window.localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets || {}));
    return true;
  } catch (error) {
    console.warn('FinTrack: could not save budgets.', error);
    return false;
  }
}

// Build the backup object. It holds every saved record plus format details.
export function buildBackup({ transactions = [], openingBalance = 0, budgets } = {}) {
  const openingNumber = Number(openingBalance);
  const safeOpening = Number.isFinite(openingNumber) ? Math.max(0, roundCurrency(openingNumber)) : 0;

  // Budgets: use the passed value, otherwise read them from storage.
  let safeBudgets = budgets;
  if (safeBudgets === undefined) {
    const read = readBudgets();
    safeBudgets = read.unreadable ? {} : read.budgets;
  }
  if (!safeBudgets || typeof safeBudgets !== 'object' || Array.isArray(safeBudgets)) {
    safeBudgets = {};
  }
  const cleanBudgets = {};
  Object.entries(safeBudgets).forEach(([key, value]) => {
    if (!isValidMonthKey(key)) return;
    const amount = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 999999999) return;
    cleanBudgets[key] = roundCurrency(amount);
  });

  // Theme preference is read from its own LocalStorage key.
  let theme = 'light';
  try {
    const savedTheme = window.localStorage.getItem('fintrack-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') theme = savedTheme;
  } catch (error) {
    console.warn('FinTrack: could not read the theme for backup.', error);
  }

  return {
    app: 'FinTrack',
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    openingBalance: safeOpening,
    transactions: transactions.map(normalizeTransaction),
    budgets: cleanBudgets,
    theme,
  };
}

// Check the text of a backup file before it can replace any records.
// Returns { ok: true, data: { transactions, openingBalance } }
// or { ok: false, error } with a short message for the user.
export function parseBackup(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    return { ok: false, error: 'The backup file is empty.' };
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return { ok: false, error: 'The backup file is not valid JSON.' };
  }

  if (!data || typeof data !== 'object' || Array.isArray(data) || data.format !== BACKUP_FORMAT) {
    return { ok: false, error: 'This file is not a FinTrack backup.' };
  }

  const version = Number(data.version);
  if (!Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'The backup file has no valid version.' };
  }
  if (version > BACKUP_VERSION) {
    return { ok: false, error: 'This backup was made by a newer version of FinTrack.' };
  }

  if (!Array.isArray(data.transactions)) {
    return { ok: false, error: 'The backup does not contain a transaction list.' };
  }

  const invalidCount = data.transactions.filter((item) => !isValidStoredTransaction(item)).length;
  if (invalidCount > 0) {
    return {
      ok: false,
      error: `The backup has ${invalidCount} invalid transaction(s). Nothing was restored.`,
    };
  }

  let openingBalance = 0;
  if (data.openingBalance !== undefined && data.openingBalance !== null) {
    const amount = typeof data.openingBalance === 'number' ? data.openingBalance : Number(data.openingBalance);
    if (!Number.isFinite(amount) || amount < 0) {
      return { ok: false, error: 'The opening balance in the backup is not valid.' };
    }
    openingBalance = roundCurrency(amount);
  }

  // Budgets (optional, but validated when present).
  let budgets = {};
  if (data.budgets !== undefined && data.budgets !== null) {
    if (typeof data.budgets !== 'object' || Array.isArray(data.budgets)) {
      return { ok: false, error: 'The backup budgets are not valid.' };
    }
    const entries = Object.entries(data.budgets);
    const parsedBudgets = {};
    for (const [key, value] of entries) {
      if (!isValidMonthKey(key)) {
        return { ok: false, error: 'The backup has an invalid budget month.' };
      }
      const amount = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(amount) || amount <= 0 || amount > 999999999) {
        return { ok: false, error: 'The backup has an invalid budget amount.' };
      }
      parsedBudgets[key] = roundCurrency(amount);
    }
    budgets = parsedBudgets;
  }

  // Theme preference (optional, but validated when present).
  let theme;
  if (data.theme !== undefined && data.theme !== null) {
    if (data.theme !== 'light' && data.theme !== 'dark') {
      return { ok: false, error: 'The backup theme is not valid.' };
    }
    theme = data.theme;
  }

  const transactions = dropDuplicateIds(data.transactions.filter((item) => !isDemoTransaction(item))).map(
    normalizeTransaction
  );

  return { ok: true, data: { transactions, openingBalance, budgets, theme } };
}
