// FinTrack – Backup and restore panel.
// Export all records to a JSON file, or restore them from an earlier backup.
// A backup is checked first, and the user confirms before records are replaced.

import { useRef, useState } from 'react';
import { useExpenses } from '../context/ExpenseContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { parseBackup } from '../utils/storage.js';
import { formatCurrency, toDateInputValue } from '../utils/calculations.js';
import ConfirmDialog from './ConfirmDialog.jsx';
import Icon from './Icon.jsx';

export default function BackupRestore() {
  const { exportData, restoreData, notify } = useExpenses();
  const { setTheme } = useTheme();
  const fileInputRef = useRef(null);
  const [pendingBackup, setPendingBackup] = useState(null);

  // Download the current records as a JSON file.
  const handleExport = () => {
    try {
      const backup = exportData();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `FinTrack_Backup_${toDateInputValue(new Date())}.json`;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('Backup file exported.');
    } catch (error) {
      console.warn('FinTrack: could not export the backup.', error);
      notify('Could not export the backup file.', 'error');
    }
  };

  // Read the chosen file, check it, then ask for confirmation.
  const handleFileChange = async (event) => {
    const file = event.target.files && event.target.files[0];
    // Clear the input so the same file can be chosen again later.
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseBackup(text);
      if (!result.ok) {
        notify(result.error, 'error');
        return;
      }
      setPendingBackup({ ...result.data, fileName: file.name });
    } catch (error) {
      console.warn('FinTrack: could not read the backup file.', error);
      notify('Could not read the selected file.', 'error');
    }
  };

  const confirmRestore = () => {
    if (!pendingBackup) return;
    restoreData(pendingBackup);
    if (pendingBackup.theme) setTheme(pendingBackup.theme);
    setPendingBackup(null);
  };

  return (
    <section className="backup-panel" aria-label="Backup and restore">
      <div className="backup-panel__text">
        <p className="backup-panel__title">Backup &amp; restore</p>
        <p className="backup-panel__hint">
          Export all records as a JSON backup file, or restore them from an earlier backup.
        </p>
      </div>

      <div className="backup-panel__actions">
        <button type="button" className="btn btn--ghost" id="export-backup-btn" onClick={handleExport}>
          <Icon name="download" size={17} />
          Export backup
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          id="restore-backup-btn"
          onClick={() => fileInputRef.current?.click()}
        >
          <Icon name="upload" size={17} />
          Restore backup
        </button>
        <input
          ref={fileInputRef}
          id="restore-backup-input"
          className="backup-panel__file"
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          tabIndex={-1}
          aria-label="Choose a backup file"
        />
      </div>

      <ConfirmDialog
        confirm={
          pendingBackup
            ? {
                title: 'Restore this backup?',
                message: `This replaces your current records with ${pendingBackup.transactions.length} transactions and an opening balance of ${formatCurrency(
                  pendingBackup.openingBalance
                )} from \"${pendingBackup.fileName}\". Your current records will be overwritten.`,
                confirmLabel: 'Restore',
                tone: 'primary',
                onConfirm: confirmRestore,
              }
            : null
        }
        onCancel={() => setPendingBackup(null)}
      />
    </section>
  );
}