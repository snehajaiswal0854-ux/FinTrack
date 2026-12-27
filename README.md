# FinTrack – Personal Expense Tracker

**Understand Your Money. Manage It Better.**

An internship project: a responsive, interactive personal expense tracker built with
HTML5, CSS3, JavaScript (ES6+), React (with Hooks and Context API), Chart.js,
LocalStorage and Vite. No backend, no login, no UI framework.

---

## 1. How to run the project

```bash
# 1. Install dependencies (only needed once)
npm install

# 2. Start the development server
npm run dev
# Open the printed URL (usually http://localhost:5173)

# 3. Create a production build
npm run build

# 4. Preview the production build
npm run preview
```

---

## 2. Folder structure

```
FinTrack/
├── index.html                      # HTML5 page shell (semantic, fonts, favicon)
├── package.json                    # Scripts and dependencies
├── vite.config.js                  # Vite + React plugin
├── public/
│   └── favicon.svg                 # App icon (₹ mark)
├── src/
│   ├── main.jsx                    # Entry point: mounts React, wraps App in ThemeProvider + ExpenseProvider
│   ├── App.jsx                     # Shell: sidebar, navbar, page switch, modals, toasts
│   ├── context/
│   │   ├── ExpenseContext.jsx      # Context API + useState/useEffect/useMemo (CRUD + persistence)
│   │   └── ThemeContext.jsx        # Light / Dark theme state + LocalStorage + data-theme
│   ├── components/
│   │   ├── Sidebar.jsx             # Brand, navigation, "Clear all data"
│   │   ├── Navbar.jsx              # Page title, date, mobile menu, theme toggle, Add button
│   │   ├── ThemeToggle.jsx         # Sun / moon button that switches the theme
│   │   ├── SummaryCard.jsx         # One financial summary card
│   │   ├── TransactionForm.jsx     # Add / edit modal with validation
│   │   ├── TransactionTable.jsx    # Desktop table (becomes cards on mobile)
│   │   ├── DateWiseHistory.jsx     # Date-wise history, daily totals, running balance
│   │   ├── FinancialReports.jsx    # Daily breakdown and monthly summary reports
│   │   ├── OpeningBalanceModal.jsx # Set / edit the Opening Balance
│   │   ├── RecentTransactions.jsx  # Latest 5 transactions on the dashboard
│   │   ├── ExpenseChart.jsx        # Chart.js doughnut + category list
│   │   ├── IncomeExpenseChart.jsx  # Chart.js bar chart (last 6 months)
│   │   ├── ConfirmDialog.jsx       # Delete / clear confirmation
│   │   ├── Toasts.jsx              # Success and error notifications
│   │   └── Icon.jsx                # Inline SVG icon set (UI + category icons)
│   ├── pages/
│   │   ├── Dashboard.jsx           # Overview page
│   │   └── Transactions.jsx        # Search / filter / sort / manage page
│   ├── utils/
│   │   ├── calculations.js         # All financial math and formatting
│   │   ├── chartTheme.js           # Reads theme CSS variables for Chart.js colors
│   │   ├── storage.js              # LocalStorage read / write / validation
│   │   ├── dateTracking.js         # Date filters, grouping, running balance, monthly summaries
│   │   └── categories.js           # Expense and income categories
│   └── styles/
│       ├── global.css              # Light + Dark theme tokens, base, layout, sidebar, modals, forms, toasts
│       ├── dashboard.css           # Hero, summary cards, charts, recent list
│       ├── transactions.css        # Filters and transaction table
│       ├── datewise.css            # Date presets, view tabs, date-wise history, reports
│       └── responsive.css          # Media queries (imported last)
```

---

## 3. Technologies used

| Technology | Use |
|---|---|
| HTML5 | Semantic structure (`aside`, `nav`, `header`, `main`, `section`, `table`, `dialog` roles) |
| CSS3 | Custom design system, grid/flex layouts, transitions, media queries |
| JavaScript (ES6+) | Modules, arrow functions, array methods, `Intl.NumberFormat` |
| React 18 | Component-based UI |
| React Hooks | `useState`, `useEffect`, `useContext`, `useMemo`, `useCallback`, `useRef` |
| Context API | Shared transaction state (`ExpenseContext`) and theme state (`ThemeContext`) |
| Chart.js 4 | Doughnut chart (expenses by category) and bar chart (income vs expenses) |
| LocalStorage | Persistent transactions and saved theme preference (`fintrack-theme`) |
| Vite | Dev server and production build |

---

## 4. Completed features

- **Dashboard**: greeting, current date, 6 summary cards (Total Income, Total Expenses,
  Current Balance, Monthly Income, Monthly Expenses, Monthly Savings), Income vs Expenses
  bar chart, Category-wise Expenses doughnut chart with amounts and percentages,
  Recent Transactions list, Quick Add button.
- **Transactions**: add, edit, delete; search (title, category, description);
  filter by category, type and date presets (All, Today, Yesterday, This week,
  This month, Specific date, Custom range); sort newest / oldest; count of shown results.
- **Date-wise tracking**: date-wise history grouped by real transaction date (newest
  date first, time order inside a day), daily totals (received, spent, net change) and
  the running balance after each transaction. The Transactions page has three views:
  Date-wise, Table and Reports (daily breakdown plus monthly income vs expense summary).
- **Opening Balance**: set or edit money the user already owns. Current Balance =
  Opening Balance + Total Income − Total Expenses. It is saved under its own key and is
  never counted as income or shown in charts or history.
- **Running balance**: Opening Balance + cumulative income − cumulative expenses, in
  date order (opening balance is treated as effective before the first transaction).
- **Categories**: Food, Travel, Shopping, Bills, Education, Healthcare, Entertainment,
  Rent, Other (expense) and Salary, Freelance, Family Support, Gift, Other (income), each with an icon.
- **Charts**: update automatically when transactions change, show friendly empty states,
  and exclude income from the category breakdown.
- **LocalStorage**: auto-save on add, edit, delete, clear; loaded on startup; invalid or
  missing data is handled safely.
- **Validation**: required title, positive amount (max 2 decimals), category required and
  matched to the type, valid date; inline messages and an error toast; delete and clear
  ask for confirmation; success toasts after each change.
- **Fresh start**: the app starts with zero transactions; no sample records are
  added. Users add their own income and expenses. Old demo records (`sample-*` ids)
  are dropped on load; real saved records are kept.
- **Light and Dark Mode**: a sun / moon button in the navbar switches the theme at once,
  without a page reload. Light Mode uses a soft blue-grey background (#F3F6FA), white
  cards, a light blue-grey sidebar, dark charcoal text (#1E2430), deep navy accents
  (#243B64) with steel blue (#5276A7) and sky blue (#8DB8E8), and muted terracotta for
  expenses. Dark Mode uses a deep navy-charcoal background (#171F2E), muted dark blue
  cards (#242F42), a darker navy sidebar (#121926), soft white text (#EEF2F8), soft blue
  accents (#6FA3E0) and muted terracotta for expenses.
  The choice is saved in LocalStorage and restored after
  a refresh (an inline script in `index.html` applies it before the first paint, so there
  is no flash of the wrong theme). All colors live in CSS variables under `:root` and
  `[data-theme='dark']`, so one set of rules serves both themes. Charts, chart tooltips,
  legends, gridlines, modals, forms, dropdowns, tables and toasts follow the active theme.
- **Responsive**: off-canvas sidebar with overlay on tablet/mobile, cards on mobile
  instead of a table, bottom-sheet form on phones, stacked charts and cards, no
  horizontal overflow.

---

## 5. React Hooks and Context API used

- **`useState`** – stores the transactions list, notifications, form fields, form errors,
  filters, active page, open/closed modal and sidebar state, and the selected theme
  (`ThemeContext`).
- **`useEffect`** – saves transactions to LocalStorage whenever they change; saves the
  theme and sets `<html data-theme>`; focuses the title field; locks page scroll and
  listens for Escape in modals; creates and destroys Chart.js charts (and rebuilds them
  when the theme changes); syncs the page with the URL hash.
- **`useContext`** – the custom `useExpenses()` hook wraps `useContext(ExpenseContext)`,
  so any component can read transactions or call add/update/delete without prop drilling.
  `useTheme()` does the same for the theme: `Navbar`/`ThemeToggle` read the theme and call
  `toggleTheme()`, and the chart components read the theme to pick their colors.
- **`useMemo`** – recalculates totals, monthly totals, chart data and the filtered list
  only when their inputs change; keeps the context value stable.
- **`useCallback`** – keeps the context functions stable between renders.
- **`useRef`** – points to the chart `<canvas>` elements and the title input.

`ExpenseContext.jsx` holds the single source of truth: `transactions` plus
`addTransaction`, `updateTransaction`, `deleteTransaction`, `clearAllTransactions`,
and the notification functions. `ExpenseProvider` wraps the app in `main.jsx`.
`ThemeContext.jsx` holds `theme` and `toggleTheme`. Chart.js draws on a canvas, so
`utils/chartTheme.js` reads the theme variables with `getComputedStyle` and passes plain
color values to the charts; each chart effect lists `theme` as a dependency and is rebuilt
when the theme changes.

---

## 6. Financial calculations (`src/utils/calculations.js`)

| Figure | Formula |
|---|---|
| Total Income | Sum of `amount` where `type === 'income'` |
| Total Expenses | Sum of `amount` where `type === 'expense'` |
| Current Balance | Total Income − Total Expenses (lifetime) |
| Monthly Income | Sum of income transactions in the current calendar month |
| Monthly Expenses | Sum of expense transactions in the current calendar month |
| Monthly Savings | Monthly Income − Monthly Expenses |
| Category breakdown | Expense totals grouped by category, largest first (income excluded) |
| Monthly series | Income and expense totals for each of the last 6 months |

All sums are rounded to 2 decimals with `roundCurrency` to avoid floating point noise.

---

## 7. LocalStorage implementation (`src/utils/storage.js`, `src/context/ThemeContext.jsx`)

- Key: `fintrack-transactions` (a JSON array).
- Key: `fintrack-theme` (`"light"` or `"dark"`). Read once in the lazy `useState`
  initializer of `ThemeProvider`; written by `useEffect` on every change. Unknown or
  missing values fall back to `"light"`. Try/catch keeps the app safe if storage is blocked.
- **Startup**: `ExpenseContext` uses a lazy `useState` initializer that calls
  `loadTransactions()`.
  - Valid saved array → used as-is (an empty array stays empty).
  - Missing or invalid data → `null` → the app starts with `[]` (no transactions).
  - Stored demo records (`sample-*` ids) are filtered out on load.
- **Saving**: a single `useEffect(() => saveTransactions(transactions), [transactions])`
  writes the list after every add, edit, delete or clear.
- **Safety**: `JSON.parse` is wrapped in `try/catch`, and each stored item is checked for
  the required fields before use, so broken data cannot crash the app.

---

## 8. Testing checklist

- [x] Add income and expense transactions; cards, charts and tables update immediately.
- [x] Edit a transaction; LocalStorage and all figures update.
- [x] Delete a transaction after confirmation.
- [x] Summary math: balance = income − expenses; savings = monthly income − monthly expenses.
- [x] Search, category filter, type filter, from/to date filter and sorting.
- [x] Charts re-render on data changes; income is excluded from the doughnut chart.
- [x] Fresh app shows ₹0 cards and empty states; refresh keeps data.
- [x] Invalid form: empty title, zero/negative/non-numeric amount, missing category, missing date.
- [x] Clear all data shows empty states on dashboard and transactions page.
- [x] Layout checked by resizing: desktop (>1024px), tablet (768–1024px), mobile (<560px).
- [x] Production build passes (`npm run build`).
