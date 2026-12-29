// FinTrack – download a monthly financial statement as a PDF.
// Uses the real application data; the selected month drives every figure.

import { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext.jsx';
import Icon from './Icon.jsx';
import { getMonthKey, formatMonthLabel } from '../utils/calculations.js';
import { downloadMonthlyStatement } from '../utils/monthlyStatement.js';

export default function MonthlyStatement({ transactions, openingBalance }) {
  const { notify } = useExpenses();
  const [monthKey, setMonthKey] = useState(() => getMonthKey());

  const handleDownload = () => {
    try {
      downloadMonthlyStatement({ transactions, openingBalance, monthKey });
      const label = formatMonthLabel(monthKey) || monthKey;
      notify(`Monthly statement for ${label} downloaded.`);
    } catch (error) {
      console.warn('FinTrack: could not create the monthly statement.', error);
      notify('Could not create the monthly statement.', 'error');
    }
  };

  return (
    <section className="panel section-gap" aria-label="Download monthly statement">
      <header className="panel__head">
        <div>
          <h2 className="panel__title">Download Monthly Statement</h2>
          <p className="panel__subtitle">
            Generate a PDF statement for a selected month from your real records.
          </p>
        </div>
      </header>

      <div className="statement-controls">
        <div className="field">
          <label className="field__label" htmlFor="statement-month">
            Month and year
          </label>
          <input
            id="statement-month"
            className="input"
            type="month"
            value={monthKey}
            onChange={(event) => setMonthKey(event.target.value)}
          />
        </div>
        <button
          type="button"
          className="btn btn--primary"
          id="download-statement-btn"
          onClick={handleDownload}
        >
          <Icon name="download" size={17} />
          Download Monthly Statement
        </button>
      </div>
    </section>
  );
}