// FinTrack – central state for transactions, built with Context API + Hooks.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  readTransactions,
  readOpeningBalance,
  readBudgets,
  saveTransactions,
  saveOpeningBalance,
  saveBudgets,
  buildBackup,
} from '../utils/storage.js';
import { formatMonthLabel, roundCurrency } from '../utils/calculations.js';

const ExpenseContext = createContext(null);

// Simple unique id for new transactions.
function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ExpenseProvider({ children }) {
  // Read LocalStorage once, on startup. Nothing is written during startup.
  // Unreadable saved data is left in storage (see the save effects below).
  const [initialData] = useState(() => ({
    transactions: readTransactions(),
    openingBalance: readOpeningBalance(),
    budgets: readBudgets(),
  }));

  // A fresh start has no transactions at all.
  const [transactions, setTransactions] = useState(() => initialData.transactions.transactions);

  // Opening Balance: money the user already owns. It lives in its own
  // LocalStorage key and is never stored as a transaction. Default is ₹0.
  const [openingBalance, setOpeningBalanceAmount] = useState(
    () => initialData.openingBalance.openingBalance
  );

  // Monthly budgets: one spending limit per month, keyed by "YYYY-MM".
  // It lives in its own LocalStorage key and never touches the transactions.
  const [budgets, setBudgets] = useState(() => initialData.budgets.budgets);

  // Toast notifications shown by the <Toasts /> component.
  const [notifications, setNotifications] = useState([]);

  // True after any user action (add, edit, delete, clear, restore, opening balance).
  // It lets startup skip saving so unreadable stored data is never overwritten.
  const userChangedRef = useRef(false);

  // useEffect: save to LocalStorage every time transactions change.
  // This covers add, edit, delete, clear and restore in one place.
  useEffect(() => {
    if (initialData.transactions.unreadable && !userChangedRef.current) return;
    saveTransactions(transactions);
  }, [transactions, initialData]);

  // Save the Opening Balance on its own key whenever it changes.
  useEffect(() => {
    if (initialData.openingBalance.unreadable && !userChangedRef.current) return;
    saveOpeningBalance(openingBalance);
  }, [openingBalance, initialData]);

  // Save the monthly budgets whenever they change.
  useEffect(() => {
    if (initialData.budgets.unreadable && !userChangedRef.current) return;
    saveBudgets(budgets);
  }, [budgets, initialData]);

  // Remove one notification from the list.
  const dismissNotification = useCallback((id) => {
    setNotifications((previous) => previous.filter((item) => item.id !== id));
  }, []);

  // Show a success or error toast. It disappears on its own after a few seconds.
  const notify = useCallback(
    (message, type = 'success') => {
      const id = makeId();
      setNotifications((previous) => [...previous, { id, message, type }]);
      window.setTimeout(() => dismissNotification(id), 3600);
    },
    [dismissNotification]
  );

  // Set or edit the Opening Balance. The Current Balance updates at once.
  const setOpeningBalance = useCallback(
    (value) => {
      const amount = Number(value);
      const safeAmount = Number.isFinite(amount) ? Math.max(0, roundCurrency(amount)) : 0;
      userChangedRef.current = true;
      setOpeningBalanceAmount(safeAmount);
      notify('Opening balance saved.');
    },
    [notify]
  );

  // Set or edit the budget for one month ("YYYY-MM").
  const setMonthlyBudget = useCallback(
    (monthKey, value) => {
      const amount = Number(value);
      if (!Number.isFinite(amount) || amount <= 0) return;
      const safeAmount = roundCurrency(amount);
      userChangedRef.current = true;
      setBudgets((previous) => ({ ...previous, [monthKey]: safeAmount }));
      const label = formatMonthLabel(monthKey);
      notify(label ? `Budget saved for ${label}.` : 'Budget saved.');
    },
    [notify]
  );

  // CREATE: add a new transaction at the top of the list.
  const addTransaction = useCallback(
    (data) => {
      const newTransaction = {
        id: makeId(),
        title: data.title.trim(),
        amount: roundCurrency(Number(data.amount)),
        type: data.type,
        category: data.category,
        date: data.date,
        description: (data.description || '').trim(),
        createdAt: new Date().toISOString(),
      };
      userChangedRef.current = true;
      setTransactions((previous) => [newTransaction, ...previous]);
      notify('Transaction added successfully.');
      return newTransaction;
    },
    [notify]
  );

  // UPDATE: replace the matching transaction with the edited values.
  // The id and the created time stay the same.
  const updateTransaction = useCallback(
    (id, data) => {
      userChangedRef.current = true;
      setTransactions((previous) =>
        previous.map((transaction) =>
          transaction.id === id
            ? {
                ...transaction,
                title: data.title.trim(),
                amount: roundCurrency(Number(data.amount)),
                type: data.type,
                category: data.category,
                date: data.date,
                description: (data.description || '').trim(),
              }
            : transaction
        )
      );
      notify('Transaction updated successfully.');
    },
    [notify]
  );

  // DELETE: remove one transaction by id.
  const deleteTransaction = useCallback(
    (id) => {
      userChangedRef.current = true;
      setTransactions((previous) => previous.filter((transaction) => transaction.id !== id));
      notify('Transaction deleted.');
    },
    [notify]
  );

  // Clear everything so the user can start with an empty history.
  const clearAllTransactions = useCallback(() => {
    userChangedRef.current = true;
    setTransactions([]);
    notify('All transactions removed. You can start fresh.');
  }, [notify]);

  // Backup: build the backup object from the current saved records.
  const exportData = useCallback(
    () => buildBackup({ transactions, openingBalance, budgets }),
    [transactions, openingBalance, budgets]
  );

  // Restore: replace the records with a checked backup (see parseBackup).
  const restoreData = useCallback(
    (backup) => {
      userChangedRef.current = true;
      setTransactions(backup.transactions);
      setOpeningBalanceAmount(backup.openingBalance);
      if (backup.budgets && typeof backup.budgets === 'object') {
        setBudgets(backup.budgets);
      }
      notify(`Backup restored. ${backup.transactions.length} transactions loaded.`);
    },
    [notify]
  );

  // useMemo keeps the context value stable unless something really changed.
  const value = useMemo(
    () => ({
      transactions,
      openingBalance,
      budgets,
      notifications,
      notify,
      dismissNotification,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      clearAllTransactions,
      setOpeningBalance,
      setMonthlyBudget,
      exportData,
      restoreData,
    }),
    [
      transactions,
      openingBalance,
      budgets,
      notifications,
      notify,
      dismissNotification,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      clearAllTransactions,
      setOpeningBalance,
      setMonthlyBudget,
      exportData,
      restoreData,
    ]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

// Custom hook: any component can call useExpenses() to read the shared state.
export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used inside an ExpenseProvider.');
  }
  return context;
}
