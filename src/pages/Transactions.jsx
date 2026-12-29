// FinTrack – Transactions page: date-wise history, table view and reports.
// Search, filters and sorting stay the same for every view.

import { useEffect, useMemo, useState } from 'react';
import { useExpenses } from '../context/ExpenseContext.jsx';
import TransactionTable from '../components/TransactionTable.jsx';
import DateWiseHistory from '../components/DateWiseHistory.jsx';
import FinancialReports from '../components/FinancialReports.jsx';
import BackupRestore from '../components/BackupRestore.jsx';
import Icon from '../components/Icon.jsx';
import { ALL_CATEGORIES, getCategoryClass } from '../utils/categories.js';
import { sortTransactionsByDate } from '../utils/calculations.js';
import {
  DATE_PRESETS,
  getDateRangeBounds,
  isWithinDateRange,
} from '../utils/dateTracking.js';

// Default values for every filter control.
const DEFAULT_FILTERS = {
  search: '',
  category: 'all',
  type: 'all',
  datePreset: 'all',
  specificDate: '',
  fromDate: '',
  toDate: '',
  sort: 'newest',
};

// The three ways to look at the same records. No data is changed by switching.
const VIEWS = [
  { id: 'datewise', label: 'Date-wise', icon: 'calendar' },
  { id: 'table', label: 'Table', icon: 'transactions' },
  { id: 'reports', label: 'Reports', icon: 'bars' },
];

export default function Transactions({ onAdd, onEdit, onRequestDelete, initialView }) {
  const { transactions, openingBalance } = useExpenses();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [view, setView] = useState(initialView || 'datewise');

  // Keep the active view in sync when navigation asks for a specific view.
  useEffect(() => {
    if (initialView) setView(initialView);
  }, [initialView]);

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
    filters.datePreset !== 'all' ||
    filters.specificDate !== '' ||
    filters.fromDate !== '' ||
    filters.toDate !== '' ||
    filters.sort !== 'newest';

  // Apply search, category, type, date filter and sorting.
  // Dates are compared as "YYYY-MM-DD" text, so no timezone shift can happen.
  // useMemo recalculates only when transactions or filters change.
  const filteredTransactions = useMemo(() => {
    const searchText = filters.search.trim().toLowerCase();
    const bounds = getDateRangeBounds(filters.datePreset, filters);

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
      const matchesDate = isWithinDateRange(transaction.date, bounds);

      return matchesSearch && matchesCategory && matchesType && matchesDate;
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
        {/* Quick date filters */}
        <div className="date-filter">
          <span className="field__label" id="date-filter-label">
            Date
          </span>
          <div className="date-presets" role="group" aria-labelledby="date-filter-label">
            {DATE_PRESETS.map((preset) => {
              const isActive = filters.datePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`date-chip ${isActive ? 'is-active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => updateFilter('datePreset', preset.id)}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {filters.datePreset === 'specific' && (
            <div className="date-inputs">
              <div className="field">
                <label className="field__label" htmlFor="filter-specific-date">
                  Pick a date
                </label>
                <input
                  id="filter-specific-date"
                  className="input"
                  type="date"
                  value={filters.specificDate}
                  onChange={(event) => updateFilter('specificDate', event.target.value)}
                />
              </div>
            </div>
          )}

          {filters.datePreset === 'custom' && (
            <div className="date-inputs">
              <div className="field">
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
              <div className="field">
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
            </div>
          )}
        </div>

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
              className={`select category-select ${
                filters.category !== 'all' ? getCategoryClass(filters.category) : ''
              }`}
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

      {/* View tabs: date-wise history, flat table or reports */}
      <div className="view-tabs" role="tablist" aria-label="Transaction views">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`view-tab-${item.id}`}
            aria-selected={view === item.id}
            aria-controls="transactions-view-panel"
            className={`view-tab ${view === item.id ? 'is-active' : ''}`}
            onClick={() => setView(item.id)}
          >
            <Icon name={item.icon} size={16} />
            {item.label}
          </button>
        ))}
      </div>

      <section
        className="panel table-panel"
        id="transactions-view-panel"
        role="tabpanel"
        aria-labelledby={`view-tab-${view}`}
      >
        {view === 'datewise' && (
          <DateWiseHistory
            transactions={transactions}
            filteredTransactions={filteredTransactions}
            openingBalance={openingBalance}
            onEdit={onEdit}
            onDelete={onRequestDelete}
            onAdd={onAdd}
            onClearFilters={clearFilters}
          />
        )}

        {view === 'reports' && (
          <FinancialReports
            transactions={transactions}
            filteredTransactions={filteredTransactions}
            openingBalance={openingBalance}
            onAdd={onAdd}
            onClearFilters={clearFilters}
          />
        )}

        {view === 'table' &&
          (transactions.length === 0 ? (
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
          ))}
      </section>

      <BackupRestore />
    </div>
  );
}
