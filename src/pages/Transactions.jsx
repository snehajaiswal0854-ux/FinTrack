// FinTrack – Transactions page: search, filter, sort and manage all records.

import { useMemo, useState } from 'react';
import { useExpenses } from '../context/ExpenseContext.jsx';
import TransactionTable from '../components/TransactionTable.jsx';
import Icon from '../components/Icon.jsx';
import { ALL_CATEGORIES } from '../utils/categories.js';
import { sortTransactionsByDate } from '../utils/calculations.js';

// Default values for every filter control.
const DEFAULT_FILTERS = {
  search: '',
  category: 'all',
  type: 'all',
  fromDate: '',
  toDate: '',
  sort: 'newest',
};

export default function Transactions({ onAdd, onEdit, onRequestDelete }) {
  const { transactions } = useExpenses();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Update one filter field without touching the others.
  const updateFilter = (field, value) => {
    setFilters((previous) => ({ ...previous, [field]: value }));
  };

  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  // True when the user changed at least one filter control.
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'all' ||
    filters.type !== 'all' ||
    filters.fromDate !== '' ||
    filters.toDate !== '' ||
    filters.sort !== 'newest';

  // Apply search, category, type, date range and sorting.
  // useMemo recalculates only when transactions or filters change.
  const filteredTransactions = useMemo(() => {
    const searchText = filters.search.trim().toLowerCase();

    const matching = transactions.filter((transaction) => {
      const title = transaction.title.toLowerCase();
      const category = transaction.category.toLowerCase();
      const description = (transaction.description || '').toLowerCase();

      const matchesSearch =
        searchText === '' ||
        title.includes(searchText) ||
        category.includes(searchText) ||
        description.includes(searchText);

      const matchesCategory = filters.category === 'all' || transaction.category === filters.category;
      const matchesType = filters.type === 'all' || transaction.type === filters.type;

      // Dates are stored as "YYYY-MM-DD", so text comparison works like date comparison.
      const matchesFromDate = filters.fromDate === '' || transaction.date >= filters.fromDate;
      const matchesToDate = filters.toDate === '' || transaction.date <= filters.toDate;

      return matchesSearch && matchesCategory && matchesType && matchesFromDate && matchesToDate;
    });

    return sortTransactionsByDate(matching, filters.sort);
  }, [transactions, filters]);

  return (
    <div className="transactions-page">
      <section className="page-head">
        <div>
          <p className="eyebrow">Transactions</p>
          <h1>All transactions</h1>
          <p className="page-head__text">
            Search, filter and manage every income and expense in one place.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={onAdd}>
          <Icon name="plus" size={18} />
          Add Transaction
        </button>
      </section>

      <section className="filters-panel" aria-label="Search and filters">
        <div className="filters-grid">
          <div className="field field--search">
            <label className="field__label" htmlFor="search-transactions">
              Search
            </label>
            <div className="input-icon-wrap">
              <span className="input-icon-wrap__icon">
                <Icon name="search" size={17} />
              </span>
              <input
                id="search-transactions"
                className="input"
                type="search"
                placeholder="Search title, category or note"
                value={filters.search}
                onChange={(event) => updateFilter('search', event.target.value)}
              />
            </div>
          </div>

          <div className="field field--category">
            <label className="field__label" htmlFor="filter-category">
              Category
            </label>
            <select
              id="filter-category"
              className="select"
              value={filters.category}
              onChange={(event) => updateFilter('category', event.target.value)}
            >
              <option value="all">All categories</option>
              {ALL_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="field field--type">
            <label className="field__label" htmlFor="filter-type">
              Type
            </label>
            <select
              id="filter-type"
              className="select"
              value={filters.type}
              onChange={(event) => updateFilter('type', event.target.value)}
            >
              <option value="all">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div className="field field--date">
            <label className="field__label" htmlFor="filter-from">
              From date
            </label>
            <input
              id="filter-from"
              className="input"
              type="date"
              value={filters.fromDate}
              onChange={(event) => updateFilter('fromDate', event.target.value)}
            />
          </div>

          <div className="field field--date">
            <label className="field__label" htmlFor="filter-to">
              To date
            </label>
            <input
              id="filter-to"
              className="input"
              type="date"
              value={filters.toDate}
              onChange={(event) => updateFilter('toDate', event.target.value)}
            />
          </div>

          <div className="field field--sort">
            <label className="field__label" htmlFor="filter-sort">
              Sort by
            </label>
            <select
              id="filter-sort"
              className="select"
              value={filters.sort}
              onChange={(event) => updateFilter('sort', event.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          <div className="filters-grid__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
            >
              Clear filters
            </button>
          </div>
        </div>

        {transactions.length > 0 && (
          <p className="filters-result">
            Showing <strong>{filteredTransactions.length}</strong> of{' '}
            <strong>{transactions.length}</strong> transactions
          </p>
        )}
      </section>

      <section className="panel table-panel" aria-label="Transaction list">
        {transactions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state__icon">
              <Icon name="inbox" size={26} />
            </span>
            <p className="empty-state__title">No transactions yet</p>
            <p className="empty-state__text">
              Your history is empty. Add your first income or expense to get started.
            </p>
            <button type="button" className="btn btn--primary" onClick={onAdd}>
              <Icon name="plus" size={18} />
              Add Transaction
            </button>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state__icon">
              <Icon name="search" size={24} />
            </span>
            <p className="empty-state__title">No matching transactions</p>
            <p className="empty-state__text">
              No transactions match the current search or filters. Try changing them.
            </p>
            <button type="button" className="btn btn--ghost" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <TransactionTable
            transactions={filteredTransactions}
            onEdit={onEdit}
            onDelete={onRequestDelete}
          />
        )}
      </section>
    </div>
  );
}
