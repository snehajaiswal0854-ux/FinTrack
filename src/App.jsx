// FinTrack – application shell.
// Keeps track of the active page, the transaction form, confirm dialogs
// and the mobile sidebar. Pages read transaction data from ExpenseContext.

import { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import TransactionForm from './components/TransactionForm.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toasts from './components/Toasts.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Transactions from './pages/Transactions.jsx';
import { useExpenses } from './context/ExpenseContext.jsx';
import { formatCurrency } from './utils/calculations.js';

// Two tiny pages, so a simple hash (#/transactions) is enough for navigation.
// An optional second segment picks the Transactions view (e.g. reports).
function getRouteFromHash() {
  const hash = window.location.hash;
  if (hash.startsWith('#/transactions')) {
    const parts = hash.replace(/^#\/?/, '').split('/');
    const view = parts[1] === 'reports' ? 'reports' : 'datewise';
    return { page: 'transactions', view };
  }
  return { page: 'dashboard', view: 'datewise' };
}

export default function App() {
  const { deleteTransaction, clearAllTransactions } = useExpenses();

  const initialRoute = getRouteFromHash();
  const [page, setPage] = useState(initialRoute.page);
  const [transactionsView, setTransactionsView] = useState(initialRoute.view);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formState, setFormState] = useState({ open: false, editing: null });
  const [confirmState, setConfirmState] = useState(null);

  // Keep the page in sync when the hash changes (for example browser back button).
  useEffect(() => {
    const handleHashChange = () => {
      const route = getRouteFromHash();
      setPage(route.page);
      setTransactionsView(route.view);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Switch page, update the hash and close the mobile sidebar.
  const navigate = useCallback((nextPage, view = 'datewise') => {
    if (nextPage === 'transactions') {
      window.location.hash = view === 'reports' ? '#/transactions/reports' : '#/transactions';
    } else {
      window.location.hash = '#/';
    }
    setPage(nextPage);
    setTransactionsView(view);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAddForm = useCallback(() => setFormState({ open: true, editing: null }), []);

  const openEditForm = useCallback((transaction) => {
    setFormState({ open: true, editing: transaction });
  }, []);

  const closeForm = useCallback(() => setFormState({ open: false, editing: null }), []);

  const closeConfirm = useCallback(() => setConfirmState(null), []);

  // Ask for confirmation before deleting one transaction.
  const requestDelete = useCallback(
    (transaction) => {
      setConfirmState({
        title: 'Delete this transaction?',
        message: `"${transaction.title}" (${formatCurrency(transaction.amount)}) will be permanently removed.`,
        confirmLabel: 'Delete',
        tone: 'danger',
        onConfirm: () => {
          deleteTransaction(transaction.id);
          setConfirmState(null);
        },
      });
    },
    [deleteTransaction]
  );

  // Ask for confirmation before clearing every transaction.
  const requestClearAll = useCallback(() => {
    setSidebarOpen(false);
    setConfirmState({
      title: 'Clear all transactions?',
      message:
        'This deletes every transaction and starts with an empty history. This cannot be undone.',
      confirmLabel: 'Clear everything',
      tone: 'danger',
      onConfirm: () => {
        clearAllTransactions();
        setConfirmState(null);
      },
    });
  }, [clearAllTransactions]);

  return (
    <div className="app-shell">
      <Sidebar
        activePage={page}
        onNavigate={navigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onRequestClearAll={requestClearAll}
      />

      {/* Dark overlay behind the mobile sidebar; hidden on desktop by CSS. */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="app-main">
        <Navbar
          activePage={page}
          onMenuClick={() => setSidebarOpen(true)}
          onAddClick={openAddForm}
        />

        <main className="page-content">
          {page === 'dashboard' ? (
            <Dashboard
              onAdd={openAddForm}
              onViewAll={() => navigate('transactions')}
              onViewExpenseStatement={() => navigate('transactions', 'reports')}
            />
          ) : (
            <Transactions
              onAdd={openAddForm}
              onEdit={openEditForm}
              onRequestDelete={requestDelete}
              initialView={transactionsView}
            />
          )}
        </main>
      </div>

      <TransactionForm
        open={formState.open}
        editingTransaction={formState.editing}
        onClose={closeForm}
      />
      <ConfirmDialog confirm={confirmState} onCancel={closeConfirm} />
      <Toasts />
    </div>
  );
}
