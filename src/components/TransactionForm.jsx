// FinTrack – add / edit transaction modal form.
// Used for both creating a new transaction and editing an existing one.

import { useEffect, useRef, useState } from 'react';
import { useExpenses } from '../context/ExpenseContext.jsx';
import { getCategoriesForType, getCategoryClass } from '../utils/categories.js';
import { parseDate, toDateInputValue } from '../utils/calculations.js';
import Icon from './Icon.jsx';

const EMPTY_FORM = {
  title: '',
  amount: '',
  type: 'expense',
  category: '',
  date: '',
  description: '',
};

// Check every field and return an object with one message per invalid field.
// An empty object means the form is valid.
function validateForm(form) {
  const errors = {};
  const title = form.title.trim();
  const amountText = String(form.amount).trim();
  const amountNumber = Number(amountText);

  if (!title) {
    errors.title = 'Please enter a transaction title.';
  } else if (title.length > 60) {
    errors.title = 'Title must be 60 characters or less.';
  }

  if (amountText === '') {
    errors.amount = 'Please enter an amount.';
  } else if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
    errors.amount = 'Amount must be a positive number.';
  } else if (!/^\d+(\.\d{1,2})?$/.test(amountText)) {
    errors.amount = 'Amount can have up to 2 decimal places.';
  } else if (amountNumber > 999999999) {
    errors.amount = 'Amount is too large.';
  }

  if (form.type !== 'income' && form.type !== 'expense') {
    errors.type = 'Please choose income or expense.';
  }

  if (!form.category) {
    errors.category = 'Please select a category.';
  } else if (!getCategoriesForType(form.type).includes(form.category)) {
    errors.category = 'Please select a valid category for this transaction type.';
  }

  if (!form.date) {
    errors.date = 'Please select a date.';
  } else if (!parseDate(form.date)) {
    errors.date = 'Please enter a valid date.';
  }

  return errors;
}

export default function TransactionForm({ open, editingTransaction, onClose }) {
  const { addTransaction, updateTransaction, notify } = useExpenses();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const titleInputRef = useRef(null);
  const isEditing = Boolean(editingTransaction);

  // Fill the form with the edited transaction, or reset it for a new one.
  useEffect(() => {
    if (!open) return;

    if (editingTransaction) {
      setForm({
        title: editingTransaction.title,
        amount: String(editingTransaction.amount),
        type: editingTransaction.type,
        category: editingTransaction.category,
        date: editingTransaction.date,
        description: editingTransaction.description || '',
      });
    } else {
      setForm({ ...EMPTY_FORM, date: toDateInputValue(new Date()) });
    }
    setErrors({});
  }, [open, editingTransaction]);

  // Put the cursor in the title field every time the form opens.
  useEffect(() => {
    if (!open) return undefined;
    const focusTimer = window.setTimeout(() => titleInputRef.current?.focus(), 60);
    return () => window.clearTimeout(focusTimer);
  }, [open]);

  // Lock page scrolling and close with Escape while the modal is open.
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  // Nothing to draw while the modal is closed.
  if (!open) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    // Clear the error of this field as soon as the user edits it.
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  // Switching type resets the category, because income and expense
  // categories are different lists.
  const handleTypeChange = (nextType) => {
    setForm((previous) => ({ ...previous, type: nextType, category: '' }));
    setErrors((previous) => ({ ...previous, type: undefined, category: undefined }));
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateForm(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      notify('Please fix the highlighted fields before saving.', 'error');
      return;
    }

    const transactionData = {
      title: form.title.trim(),
      amount: Number(form.amount),
      type: form.type,
      category: form.category,
      date: form.date,
      description: form.description.trim(),
    };

    if (isEditing) updateTransaction(editingTransaction.id, transactionData);
    else addTransaction(transactionData);

    onClose();
  };

  const categoryOptions = getCategoriesForType(form.type);

  return (
    <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="transaction-modal-title">
        <header className="modal__header">
          <div>
            <h2 id="transaction-modal-title">
              {isEditing ? 'Edit transaction' : 'Add transaction'}
            </h2>
            <p>
              {isEditing
                ? 'Update the details and save your changes.'
                : 'Record a new income or expense entry.'}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close form">
            <Icon name="close" size={18} />
          </button>
        </header>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <span className="field__label" id="type-label">
              Transaction type
            </span>
            <div className="type-toggle" role="group" aria-labelledby="type-label">
              <button
                type="button"
                className={`type-toggle__btn type-toggle__btn--income ${
                  form.type === 'income' ? 'is-active' : ''
                }`}
                onClick={() => handleTypeChange('income')}
                aria-pressed={form.type === 'income'}
              >
                <Icon name="arrowDownLeft" size={17} />
                Income
              </button>
              <button
                type="button"
                className={`type-toggle__btn type-toggle__btn--expense ${
                  form.type === 'expense' ? 'is-active' : ''
                }`}
                onClick={() => handleTypeChange('expense')}
                aria-pressed={form.type === 'expense'}
              >
                <Icon name="arrowUpRight" size={17} />
                Expense
              </button>
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="tx-title">
              Title <span className="field__required">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="tx-title"
              name="title"
              className={`input ${errors.title ? 'input--error' : ''}`}
              type="text"
              placeholder="e.g. Grocery shopping"
              value={form.title}
              onChange={handleChange}
              maxLength={60}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'tx-title-error' : undefined}
            />
            {errors.title && (
              <p className="form__error" id="tx-title-error">
                {errors.title}
              </p>
            )}
          </div>

          <div className="form__row">
            <div className="field">
              <label className="field__label" htmlFor="tx-amount">
                Amount (₹) <span className="field__required">*</span>
              </label>
              <input
                id="tx-amount"
                name="amount"
                className={`input ${errors.amount ? 'input--error' : ''}`}
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={handleChange}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? 'tx-amount-error' : undefined}
              />
              {errors.amount && (
                <p className="form__error" id="tx-amount-error">
                  {errors.amount}
                </p>
              )}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="tx-date">
                Date <span className="field__required">*</span>
              </label>
              <input
                id="tx-date"
                name="date"
                className={`input ${errors.date ? 'input--error' : ''}`}
                type="date"
                value={form.date}
                onChange={handleChange}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? 'tx-date-error' : undefined}
              />
              {errors.date && (
                <p className="form__error" id="tx-date-error">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="tx-category">
              Category <span className="field__required">*</span>
            </label>
            <select
              id="tx-category"
              name="category"
              className={`select category-select ${form.category ? getCategoryClass(form.category) : ''} ${
                errors.category ? 'input--error' : ''
              }`}
              value={form.category}
              onChange={handleChange}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'tx-category-error' : undefined}
            >
              <option value="">Select a category</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="form__error" id="tx-category-error">
                {errors.category}
              </p>
            )}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="tx-description">
              Description <span className="field__optional">(optional)</span>
            </label>
            <textarea
              id="tx-description"
              name="description"
              className="textarea"
              rows="3"
              placeholder="Add a short note about this transaction"
              value={form.description}
              onChange={handleChange}
              maxLength={200}
            />
          </div>

          <div className="form__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              <Icon name="check" size={17} />
              {isEditing ? 'Save changes' : 'Add transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
