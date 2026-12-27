// FinTrack – modal to view and change the Opening Balance.
// The Opening Balance is money the user already owns. It is saved in its own
// LocalStorage key and is never stored as an income transaction.

import { useEffect, useRef, useState } from 'react';
import { useExpenses } from '../context/ExpenseContext.jsx';
import Icon from './Icon.jsx';

// Check the typed amount. Returns an error message, or an empty string when valid.
function validateAmount(amountText) {
  const text = String(amountText).trim();
  const amountNumber = Number(text);

  if (text === '') {
    return 'Please enter an opening balance. Enter 0 if you have none.';
  }
  if (!Number.isFinite(amountNumber) || amountNumber < 0) {
    return 'Opening balance must be 0 or more.';
  }
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return 'Amount can have up to 2 decimal places.';
  }
  if (amountNumber > 999999999) {
    return 'Amount is too large.';
  }
  return '';
}

export default function OpeningBalanceModal({ open, onClose }) {
  const { openingBalance, setOpeningBalance, notify } = useExpenses();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const amountInputRef = useRef(null);

  // Fill the field with the saved value every time the modal opens.
  useEffect(() => {
    if (!open) return;
    setAmount(String(openingBalance));
    setError('');
  }, [open, openingBalance]);

  // Put the cursor in the amount field every time the modal opens.
  useEffect(() => {
    if (!open) return undefined;
    const focusTimer = window.setTimeout(() => amountInputRef.current?.focus(), 60);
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

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationError = validateAmount(amount);

    if (validationError) {
      setError(validationError);
      notify('Please fix the highlighted field before saving.', 'error');
      return;
    }

    setOpeningBalance(Number(String(amount).trim()));
    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
      <div
        className="modal modal--opening"
        role="dialog"
        aria-modal="true"
        aria-labelledby="opening-modal-title"
      >
        <header className="modal__header">
          <div>
            <h2 id="opening-modal-title">Opening Balance</h2>
            <p>Enter the money you already have in your bank account.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close form">
            <Icon name="close" size={18} />
          </button>
        </header>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="opening-amount">
              Amount (₹) <span className="field__required">*</span>
            </label>
            <input
              ref={amountInputRef}
              id="opening-amount"
              name="openingBalance"
              className={`input ${error ? 'input--error' : ''}`}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                setError('');
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'opening-amount-error' : 'opening-amount-help'}
            />
            {error ? (
              <p className="form__error" id="opening-amount-error">
                {error}
              </p>
            ) : (
              <p className="form__hint" id="opening-amount-help">
                This amount is added to Current Balance only. It is not counted as income.
              </p>
            )}
          </div>

          <div className="form__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              <Icon name="check" size={17} />
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
