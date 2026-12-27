import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { ExpenseProvider } from './context/ExpenseContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';

// Stylesheets are imported here so they apply to the whole application.
// responsive.css is imported last so its media queries win over base rules.
import './styles/global.css';
import './styles/dashboard.css';
import './styles/transactions.css';
import './styles/datewise.css';
import './styles/responsive.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* ThemeProvider sets <html data-theme> and saves the choice in LocalStorage.
        ExpenseProvider shares the transaction state with every component. */}
    <ThemeProvider>
      <ExpenseProvider>
        <App />
      </ExpenseProvider>
    </ThemeProvider>
  </StrictMode>
);
