// FinTrack – LocalStorage helpers.
// Transactions are saved as a JSON string under one key.

const STORAGE_KEY = 'fintrack-transactions';
const OPENING_BALANCE_KEY = 'fintrack-opening-balance';

// Check that a stored item has the shape of a real transaction.
// This protects the app from broken or hand-edited LocalStorage data.
function isValidStoredTransaction(item) {
  if (!item || typeof item !== 'object') return false;
  if (typeof item.id !== 'string' || item.id.length === 0) return false;
  if (typeof item.title !== 'string' || item.title.trim().length === 0) return false;
  if (typeof item.amount !== 'number' || !Number.isFinite(item.amount) || item.amount <= 0) return false;
  if (item.type !== 'income' && item.type !== 'expense') return false;
  if (typeof item.category !== 'string' || item.category.length === 0) return false;
  if (typeof item.date !== 'string' || item.date.length === 0) return false;
  return true;
}

// The old demo records used ids like "sample-1". Drop them on load so the
// cleanup reaches browsers that already saved them, while every real
// user-created record (random id) stays untouched.
function isDemoTransaction(item) {
  return typeof item.id === 'string' && item.id.startsWith('sample-');
}

// Read transactions from LocalStorage.
// Returns:
//   - an array (possibly empty) when saved data exists and is valid
//   - null when no data exists yet or the stored data is invalid
export function loadTransactions() {
  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    if (rawValue === null) return null;

    const parsedValue = JSON.parse(rawValue);
    if (!Array.isArray(parsedValue)) return null;

    return parsedValue
      .filter(isValidStoredTransaction)
      .filter((item) => !isDemoTransaction(item))
      .map((item) => ({
        id: item.id,
        title: item.title,
        amount: item.amount,
        type: item.type,
        category: item.category,
        date: item.date,
        description: typeof item.description === 'string' ? item.description : '',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
      }));
  } catch (error) {
    // Invalid JSON or blocked storage: handle it safely by treating it as no data.
    console.warn('FinTrack: could not read saved transactions.', error);
    return null;
  }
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
// Returns a number of 0 or more, or null when nothing valid is saved yet.
// The app then uses the default value of ₹0.
export function loadOpeningBalance() {
  try {
    const rawValue = window.localStorage.getItem(OPENING_BALANCE_KEY);
    if (rawValue === null) return null;

    const parsedValue = JSON.parse(rawValue);
    const amount = typeof parsedValue === 'number' ? parsedValue : Number(parsedValue);
    if (!Number.isFinite(amount) || amount < 0) return null;

    return Math.round((amount + Number.EPSILON) * 100) / 100;
  } catch (error) {
    console.warn('FinTrack: could not read the opening balance.', error);
    return null;
  }
}

// Write the Opening Balance to LocalStorage under its own key.
// Returns true when the save worked, false when the browser blocked storage.
export function saveOpeningBalance(value) {
  try {
    const amount = Number(value);
    const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round((amount + Number.EPSILON) * 100) / 100) : 0;
    window.localStorage.setItem(OPENING_BALANCE_KEY, JSON.stringify(safeAmount));
    return true;
  } catch (error) {
    console.warn('FinTrack: could not save the opening balance.', error);
    return false;
  }
}
