// FinTrack – small success / error notifications shown in the corner.

import { useExpenses } from '../context/ExpenseContext.jsx';
import Icon from './Icon.jsx';

export default function Toasts() {
  const { notifications, dismissNotification } = useExpenses();

  if (notifications.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {notifications.map((notification) => {
        const isError = notification.type === 'error';
        return (
          <div key={notification.id} className={`toast toast--${notification.type}`} role="status">
            <span className="toast__icon">
              <Icon name={isError ? 'alert' : 'check'} size={17} />
            </span>
            <p className="toast__text">{notification.message}</p>
            <button
              type="button"
              className="toast__close"
              onClick={() => dismissNotification(notification.id)}
              aria-label="Dismiss notification"
            >
              <Icon name="close" size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
