// FinTrack – one financial summary card (income, expense, balance or savings).

import Icon from './Icon.jsx';

export default function SummaryCard({
  label,
  value,
  icon,
  tone = 'neutral',
  hint,
  negative = false,
  action,
}) {
  return (
    <article className={`summary-card summary-card--${tone}`}>
      <div className="summary-card__head">
        <span className="summary-card__icon">
          <Icon name={icon} size={18} />
        </span>
        <span className="summary-card__label">{label}</span>
        {action && <span className="summary-card__action">{action}</span>}
      </div>
      <p className={`summary-card__value ${negative ? 'is-negative' : ''}`}>{value}</p>
      {hint && <p className="summary-card__hint">{hint}</p>}
    </article>
  );
}
