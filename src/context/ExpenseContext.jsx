// FinTrack – central state for transactions, built with Context API + Hooks.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadTransactions, saveTransactions, loadOpeningBalance, saveOpeningBalance } from '../utils/storage.js';
import { roundCurrency } from '../utils/calculations.js';

const ExpenseContext = createContext(null);

// Simple unique id for new transactions.
function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ExpenseProvider({ children }) {
  // useState with a lazy initializer: read LocalStorage once, on startup.
  // A fresh start has no transactions at all.
  const [transactions, setTransactions] = useState(() => loadTransactions() ?? []);

  // Opening Balance: money the user already owns. It lives in its own
  // LocalStorage key and is never stored as a transaction. Default is ₹0.
  const [openingBalance, setOpeningBalanceAmount] = useState(() => loadOpeningBalance() ?? 0);

  // Toast notifications shown by the <Toasts /> component.
  const [notifications, setNotifications] = useState([]);

  // useEffect: save to LocalStorage every time transactions change.
  // This covers add, edit, delete and clear in one place.
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  // Save the Opening Balance on its own key whenever it changes.
  useEffect(() => {
    saveOpeningBalance(openingBalance);
  }, [openingBalance]);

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
      setOpeningBalanceAmount(safeAmount);
      notify('Opening balance saved.');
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
      setTransactions((previous) => [newTransaction, ...previous]);
      notify('Transaction added successfully.');
      return newTransaction;
    },
    [notify]
  );

  // UPDATE: replace the matching transaction with the edited values.
  const updateTransaction = useCallback(
    (id, data) => {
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
      setTransactions((previous) => previous.filter((transaction) => transaction.id !== id));
      notify('Transaction deleted.');
    },
    [notify]
  );

  // Clear everything so the user can start with an empty history.
  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    notify('All transactions removed. You can start fresh.');
  }, [notify]);

  // useMemo keeps the context value stable unless something really changed.
  const value = useMemo(
    () => ({
      transactions,
      openingBalance,
      notifications,
      notify,
      dismissNotification,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      clearAllTransactions,
      setOpeningBalance,
    }),
    [
      transactions,
      openingBalance,
      notifications,
      notify,
      dismissNotification,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      clearAllTransactions,
      setOpeningBalance,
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
