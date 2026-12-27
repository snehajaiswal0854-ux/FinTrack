// FinTrack – confirmation dialog used before deleting or clearing data.

import { useEffect } from 'react';
import Icon from './Icon.jsx';

export default function ConfirmDialog({ confirm, onCancel }) {
  // Close with the Escape key while the dialog is open.
  useEffect(() => {
    if (!confirm) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirm, onCancel]);

  if (!confirm) return null;

  const isDanger = confirm.tone === 'danger';

  return (
    <div
      className="modal-backdrop modal-backdrop--confirm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        className="modal modal--confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
      >
        <span className={`confirm-icon ${isDanger ? 'confirm-icon--danger' : ''}`}>
          <Icon name={isDanger ? 'trash' : 'alert'} size={24} />
        </span>
        <h2 id="confirm-title">{confirm.title}</h2>
        <p id="confirm-message">{confirm.message}</p>
        <div className="modal__footer">
          {/* Focus stays on Cancel for destructive actions, to avoid accidental confirms. */}
          <button type="button" className="btn btn--ghost" onClick={onCancel} autoFocus={isDanger}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn ${isDanger ? 'btn--danger' : 'btn--primary'}`}
            onClick={confirm.onConfirm}
            autoFocus={!isDanger}
          >
            {confirm.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
