# FinTrack – Personal Expense Tracker

**Understand Your Money. Manage It Better.**

**Live website:** https://fintrack-moneylog.vercel.app

FinTrack is an internship project: a responsive personal expense tracker built with
HTML5, CSS3, JavaScript (ES6+), React (with Hooks and Context API), Chart.js,
LocalStorage and Vite. It has no backend, no login and no UI framework.

---

## 1. Project Introduction

FinTrack helps a person record daily income and expenses and understand where the
money goes. A user can set an opening balance, add income and expense transactions with
a real date, see a date-wise history with daily totals and a running balance, filter
records by date, and read simple reports. All records stay in the browser through
LocalStorage, so a refresh or a new visit never loses data. A JSON backup file can be
exported and restored for safety.

The design uses a calm blue theme with a Light and Dark mode. The app is fully
responsive: sidebar navigation on desktop, an off-canvas menu on tablet and mobile.

---

## 2. Objectives

- Record all income and expenses with title, amount, category, date and a note.
- Show correct numbers: **Current Balance = Opening Balance + Total Income − Total Expenses**.
- Never count the Opening Balance as income or show it in charts or history.
- Show transactions by real date, with daily received, spent and net change values.
- Show the running balance after each transaction.
- Filter records by Today, Yesterday, This week, This month, Specific date, Custom range or All.
- Save every change at once and restore everything on the next visit.
- Set a monthly spending limit, track the remaining budget and warn the user near or over the limit.
- Give every category a clear colour and icon, everywhere it appears.
- Let a user export all records as a JSON backup and restore them safely.
- Show working charts and a clear dashboard in Light and Dark mode.
- Keep the app simple to install, build and deploy.

---

## 3. Features

### Dashboard
- Greeting, current date and a quick add button.
- Six summary cards: Total Income, Total Expenses, Current Balance (with the opening
  balance breakdown and a **Set Opening Balance** button), Monthly Income, Monthly
  Expenses and Monthly Savings.
- **Monthly Budget** panel with the month picker, budget, spent amount, remaining
  amount, progress bar and a warning near or over the limit.
- **Income vs Expenses** bar chart (last 6 months) and **Category-wise Expenses**
  doughnut chart with amounts and percentages. Income is excluded from the category chart.
- Recent Transactions list with the latest 5 entries.

### Monthly Budget
- Enter a monthly spending limit and press **Save Budget**. Each month keeps its own
  budget (`YYYY-MM`), so December and November can have different limits.
- Shows **Monthly Budget**, **Spent So Far**, **Remaining**
  (`Remaining = Monthly Budget − Monthly Expenses`) and a progress bar with the used
  percentage.
- Only expenses count. Income and the Opening Balance are never included.
- Updates at once after every add, edit or delete of an expense in that month.
- Warns when 80% or more is used, and shows an over-budget message when spending
  passes the limit.
- Saved in LocalStorage, restored after a refresh, and the saved budget can be edited
  at any time. The month picker opens any month to view or change its budget.

### Transactions
- Add, edit and delete transactions with validation and confirmation dialogs.
- Fields: title, amount (₹, up to 2 decimals), type (income or expense), category,
  date and an optional description.
- Editing keeps the same transaction id, created time and saved date.
- Search by title, category or note.
- Filter by category, type and date presets (All, Today, Yesterday, This week,
  This month, Specific date, Custom range), and sort newest or oldest.
- Three views on the same data:
  - **Date-wise**: groups by real date (newest first), shows daily Received, Spent and
    Net Change, and the running balance after each transaction.
  - **Table**: flat list with all details and actions.
  - **Reports**: total income, total expenses and net savings, a daily breakdown table
    and a monthly summary with income and expense bars.
  - **Expense Statement**: generate an expense statement for a selected month or any
    custom date range, with quick filters (today, yesterday, last 2/7/30 days, this
    week, this month), category-wise spending breakdown, daily spending totals,
    date-wise expense transactions and a downloadable PDF.

### Opening Balance
- Money the user already owns. Stored under its own LocalStorage key.
- It is never stored as a transaction and never counted in income or charts.
- The Current Balance and running balance start from it.

### Categories
- Expense: Food, Travel, Shopping, Bills, Education, Healthcare, Entertainment, Rent, Other.
- Income: Salary, Freelance, Family Support, Gift, Other.
- Each category has its own icon and its own soft colour (background, text and accent)
  in Light and Dark mode.
- The same colour and icon follow a category in the recent transactions, date-wise
  history, table view, category filters, category-wise expense chart, transaction form
  and the form's category dropdown.

### Data storage and safety
- LocalStorage keeps transactions, opening balance, monthly budgets and the theme choice.
- Auto-save after every add, edit, delete, clear, restore or opening balance change.
- Startup never writes to storage, so unreadable saved data is never overwritten.
- Repeated ids are dropped; broken items are skipped; a raw recovery copy is kept if
  stored data cannot be read.
- No demo or sample transactions are created. A new user starts empty.

### Backup and restore
- **Export backup** downloads a JSON file with the opening balance, all transactions
  (dates, categories, descriptions included), monthly budgets, theme preference and
  format/version details.
- Monthly budgets are saved under their own LocalStorage key and are also included in
  the backup file.
- **Restore backup** checks the file first (JSON, format, version, opening balance,
  every transaction), shows a count, and asks for confirmation before replacing records.
- Bad files show an error message and change nothing.

### Design
- Blue theme with CSS variables for Light and Dark mode; the theme choice is saved and
  applied before the first paint (no flash of the wrong theme).
- Responsive layout for desktop, tablet and mobile; charts, tables and modals follow
  the active theme.

---

## 4. Technology Stack

| Technology | Use |
|---|---|
| HTML5 | Semantic page structure |
| CSS3 | Custom design system, CSS variables, grid/flex, media queries, Light/Dark themes |
| JavaScript (ES6+) | Modules, array methods, `Intl.NumberFormat`, JSON |
| React 18 | Component-based UI |
| React Hooks | `useState`, `useEffect`, `useContext`, `useMemo`, `useCallback`, `useRef` |
| Context API | Shared state in `ExpenseContext` and `ThemeContext` |
| Chart.js 4 | Doughnut chart and bar chart |
| LocalStorage | Persistent records, opening balance, theme and backup recovery |
| Vite 6 | Dev server and production build |
| Vercel | Public hosting (static build) |
| Git and GitHub | Version control and source hosting |

No other libraries are used.

---

## 5. Screenshots

All screenshots below are real captures of the running FinTrack app. They were taken
with the same records in the browser: an opening balance of ₹10,000, 16 transactions
from October to December 2026, total income ₹73,500, total expenses ₹34,100, current
balance ₹49,400 and a saved December 2026 budget of ₹30,000.

### Dashboard – Light Mode

![FinTrack Dashboard in Light Mode](screenshots/01-dashboard-light.png)

*Dashboard in Light Mode: welcome banner, six summary cards (Total Income ₹73,500,
Total Expenses ₹34,100, Current Balance ₹49,400 with "Opening balance ₹10,000 + income −
expenses"), the Monthly Budget panel, the Income vs Expenses bar chart for the last
6 months, the Category-wise Expenses doughnut chart (₹34,100 total, Rent 70%) and the
latest 5 transactions.*

### Dashboard – Dark Mode

![FinTrack Dashboard in Dark Mode](screenshots/02-dashboard-dark.png)

*Dashboard in Dark Mode with the same records. The saved theme is applied on reload,
and the cards, budget panel, charts, tooltips and text follow the dark colour variables.*

### Monthly Budget with spending progress (Light Mode)

![Monthly Budget panel with spending progress in Light Mode](screenshots/03-budget-progress-light.png)

*Monthly Budget panel for December 2026: budget ₹30,000, spent so far ₹28,000 (expenses
only), remaining ₹2,000, a 93% progress bar and a warning that says the user is close to
the budget. The edit field holds the saved budget and **Save Budget** updates it.*

### Monthly Budget with spending progress (Dark Mode)

![Monthly Budget panel with spending progress in Dark Mode](screenshots/04-budget-progress-dark.png)

*The same budget panel in Dark Mode. The progress bar and the warning use the dark theme
colours.*

### Transactions – Date-wise history (Light Mode)

![Date-wise transaction history in Light Mode](screenshots/05-transactions-datewise-light.png)

*Transactions page with date filter chips (All, Today, Yesterday, This week, This month,
Specific date, Custom range), search, category, type and sort controls. The Date-wise
view groups records by real date, newest first, shows daily Received, Spent and Net
Change, the running balance after each entry, and a coloured category icon and label
for every transaction (for example, Balance ₹49,400 after the latest expense).*

### Transactions – Date-wise history (Dark Mode)

![Date-wise transaction history in Dark Mode](screenshots/06-transactions-datewise-dark.png)

*The same Date-wise view in Dark Mode. Each category keeps its own soft colour and icon,
and income and expense amounts keep their blue and terracotta tones.*

### Transactions – Table view (Light Mode)

![Transactions table view](screenshots/07-transactions-table-light.png)

*Table view with all transaction details: title and note, coloured category label, date
(29 Dec 2026), type badge, amount and edit/delete actions. On phones the table turns
into cards.*

### Category-wise Expenses chart (Light Mode)

![Category-wise Expenses doughnut chart in Light Mode](screenshots/08-category-chart-light.png)

*Category-wise Expenses doughnut chart with total spent ₹34,100. Every slice, icon,
name, percentage and amount uses the same category colour, and income is excluded.*

### Category-wise Expenses chart (Dark Mode)

![Category-wise Expenses doughnut chart in Dark Mode](screenshots/09-category-chart-dark.png)

*The same chart in Dark Mode. The slices and labels switch to the dark category colours.*

### Analytics – Reports view (Light Mode)

![Reports and analytics view](screenshots/10-reports-light.png)

*Reports view: total income ₹73,500, total expenses ₹34,100 and net savings ₹39,400,
the daily breakdown table for all 16 active days, the monthly summary bars for October,
November and December 2026, and the Backup & restore panel at the bottom.*

### Opening Balance dialog

![Opening Balance modal](screenshots/11-opening-balance-modal.png)

*The Opening Balance dialog, opened from the Current Balance card. It shows the saved
value (₹10,000) and explains that this amount is added to Current Balance only and is
not counted as income. Saving updates Current Balance and the running balance at once.*

### Mobile – Dashboard (Light Mode, 390 px wide)

![FinTrack dashboard on a phone in Light Mode](screenshots/12-mobile-dashboard-light.png)

*Phone layout (390 × 844): off-canvas menu button, compact "Add" button, stacked summary
cards, the Monthly Budget panel with three compact stats and a full-width Quick Add
button. No horizontal scroll.*

### Mobile – Monthly Budget (Light Mode, 390 px wide)

![Monthly Budget panel on a phone](screenshots/13-mobile-budget-light.png)

*Monthly Budget panel on a phone: month picker, three stats side by side, progress bar,
warning message, input and full-width **Save Budget** button.*

### Mobile – Transactions date-wise (Light Mode, 390 px wide)

![FinTrack transactions on a phone](screenshots/14-mobile-transactions-light.png)

*Phone layout of the Transactions page: filter chips wrap, controls stack, and each
date group stays readable with its daily totals and coloured category labels.*

### Tablet – Dashboard (Light Mode, 820 px wide)

![FinTrack dashboard on a tablet](screenshots/15-tablet-dashboard-light.png)

*Tablet layout (820 × 1180): summary cards in three columns, the Monthly Budget panel,
full-width charts stacked below, and the same blue theme.*

### Mobile – Dashboard (Dark Mode, 390 px wide)

![FinTrack dashboard on a phone in Dark Mode](screenshots/16-mobile-dashboard-dark.png)

*Phone layout in Dark Mode. The theme choice is saved in the browser and restored on
the next visit.*

---

## 6. Installation and Running Locally

Requirements: Node.js 18 or newer (tested on Node 26) and npm.

```bash
# 1. Get the code
git clone https://github.com/snehajaiswal0854-ux/FinTrack.git
cd FinTrack

# 2. Install dependencies (only needed once)
npm install

# 3. Start the development server
npm run dev
# Open the printed URL (usually http://localhost:5173)

# 4. Create a production build (output in dist/)
npm run build

# 5. Preview the production build
npm run preview
```

No environment variables, API keys or backend are needed.

---

## 7. Deployment

- **Platform:** Vercel (static hosting for the Vite frontend).
- **Public URL:** https://fintrack-moneylog.vercel.app
- **Framework preset:** Vite (auto-detected).
- **Build command:** `npm run build` (runs `vite build`).
- **Output directory:** `dist`.
- **Routing:** the app uses hash routes (`#/` and `#/transactions`), so no rewrite
  rules are needed.
- **Deploy again from the CLI:**

```bash
npx vercel@latest deploy --prod --yes --name fintrack
```

The production site was checked in a browser after deployment: page load, add income
₹500 and expense ₹200, opening balance ₹10,000, Current Balance ₹10,300, reload,
theme restore, edit, delete, backup export and backup restore all worked there. The
updated production build was checked the same way: Monthly Budget save and restore
after refresh, budget warnings, category colours in Light and Dark mode, the mobile
layout, opening balance, date-wise tracking and backup export.

---

## 8. Folder Structure

```
FinTrack/
├── index.html                      # HTML5 page shell (fonts, favicon, theme bootstrap)
├── package.json                    # Scripts and dependencies
├── vite.config.js                  # Vite + React plugin
├── public/
│   └── favicon.svg                 # App icon (₹ mark)
├── screenshots/                    # Real app screenshots used in this README
├── src/
│   ├── main.jsx                    # Entry point (ThemeProvider + ExpenseProvider)
│   ├── App.jsx                     # Shell: sidebar, navbar, pages, modals, toasts
│   ├── context/
│   │   ├── ExpenseContext.jsx      # Context API: CRUD, opening balance, backup, persistence
│   │   └── ThemeContext.jsx        # Light / Dark theme state + LocalStorage
│   ├── components/
│   │   ├── Sidebar.jsx             # Brand, navigation, "Clear all data"
│   │   ├── Navbar.jsx              # Page title, date, menu, theme toggle, Add button
│   │   ├── ThemeToggle.jsx         # Sun / moon switch
│   │   ├── SummaryCard.jsx         # One financial summary card
│   │   ├── TransactionForm.jsx     # Add / edit modal with validation
│   │   ├── TransactionTable.jsx    # Table view (cards on mobile)
│   │   ├── DateWiseHistory.jsx     # Date-wise history, daily totals, running balance
│   │   ├── FinancialReports.jsx    # Daily breakdown and monthly summary reports
│   │   ├── OpeningBalanceModal.jsx # Set / edit the Opening Balance
│   │   ├── BackupRestore.jsx       # Export / restore a JSON backup file
│   │   ├── RecentTransactions.jsx  # Latest 5 transactions on the dashboard
│   │   ├── MonthlyBudget.jsx       # Monthly spending limit, progress and warning
│   │   ├── ExpenseChart.jsx        # Chart.js doughnut + category list
│   │   ├── IncomeExpenseChart.jsx  # Chart.js bar chart (last 6 months)
│   │   ├── ConfirmDialog.jsx       # Delete / clear / restore confirmation
│   │   ├── Toasts.jsx              # Success and error notifications
│   │   └── Icon.jsx                # Inline SVG icons (UI + categories)
│   ├── pages/
│   │   ├── Dashboard.jsx           # Overview page
│   │   └── Transactions.jsx        # Filters, views (Date-wise, Table, Reports)
│   ├── utils/
│   │   ├── calculations.js         # Financial math and formatting
│   │   ├── chartTheme.js           # Theme CSS variables for Chart.js colours
│   │   ├── storage.js              # LocalStorage read/write, validation, backup helpers
│   │   ├── dateTracking.js         # Date filters, grouping, running balance, monthly totals
│   │   └── categories.js           # Expense and income categories + colour classes
│   └── styles/
│       ├── global.css              # Theme tokens, base, sidebar, modals, forms, toasts
│       ├── dashboard.css           # Hero, summary cards, charts, recent list
│       ├── transactions.css        # Filters, table, backup panel
│       ├── datewise.css            # Date presets, view tabs, date-wise history, reports
│       └── responsive.css          # Media queries (imported last)
```

---

## 9. Financial Calculations (`src/utils/calculations.js`)

| Figure | Formula |
|---|---|
| Total Income | Sum of `amount` where `type === 'income'` |
| Total Expenses | Sum of `amount` where `type === 'expense'` |
| Current Balance | Opening Balance + Total Income − Total Expenses |
| Monthly Income | Sum of income in the current calendar month |
| Monthly Expenses | Sum of expenses in the current calendar month |
| Monthly Savings | Monthly Income − Monthly Expenses |
| Daily totals | Income and expenses grouped by the transaction date (text `YYYY-MM-DD`) |
| Running balance | Opening Balance + cumulative income − cumulative expenses, in date order |
| Category breakdown | Expense totals by category, largest first (income excluded) |
| Monthly series | Income and expense totals for each of the last 6 months |
| Monthly Budget | Saved spending limit for the selected month (`YYYY-MM`) |
| Spent So Far | Sum of expenses in the selected month (income and opening balance excluded) |
| Remaining Budget | Monthly Budget − Monthly Expenses (shown as over budget when negative) |
| Budget progress | Spent ÷ Budget × 100; warning at 80% or more, over budget above 100% |

All sums are rounded to 2 decimals with `roundCurrency` to avoid floating point noise.

---

## 10. LocalStorage and Backup Format

Keys used (`src/utils/storage.js`, `src/context/ThemeContext.jsx`):

| Key | Contents |
|---|---|
| `fintrack-transactions` | JSON array of transactions: `id`, `title`, `amount`, `type`, `category`, `date`, `description`, `createdAt` |
| `fintrack-opening-balance` | JSON number, default `0` |
| `fintrack-budgets` | JSON object of monthly budgets, for example `{ "2026-12": 30000 }` |
| `fintrack-theme` | `"light"` or `"dark"` |
| `fintrack-recovery-transactions` | Raw copy of unreadable transaction data (kept once) |
| `fintrack-recovery-opening-balance` | Raw copy of unreadable opening balance data (kept once) |
| `fintrack-recovery-budgets` | Raw copy of unreadable budget data (kept once) |

- **Startup:** lazy `useState` initializers call `readTransactions()` and
  `readOpeningBalance()`. Valid data is used as-is. Unreadable data is left in storage
  and also copied to a recovery key; startup does not save, so nothing is overwritten.
- **Saving:** `useEffect` saves the transaction list after every add, edit, delete,
  clear or restore, saves the opening balance whenever it changes, and saves the monthly
  budgets whenever one is set or edited.
- **Safety:** `JSON.parse` and `JSON.stringify` use `try/catch`; each item is checked for
  required fields and a real date; repeated ids are dropped; old demo ids (`sample-*`)
  are ignored.
- **Backup format:** `{ app: "FinTrack", format: "fintrack-backup", version: 1,
  exportedAt, openingBalance, transactions, budgets, theme }`. `parseBackup()` checks
  the format, version, opening balance, budgets, theme and every transaction before a
  restore.

---

## 11. React Hooks and Context API

- **`useState`** – transactions, opening balance, notifications, form fields, filters,
  active page, modals, sidebar state and theme.
- **`useEffect`** – saves transactions and opening balance; saves the theme and sets
  `<html data-theme>`; focuses inputs; locks page scroll and handles Escape in modals;
  creates/rebuilds Chart.js charts on theme change; syncs the page with the URL hash.
- **`useContext`** – `useExpenses()` shares records and actions; `useTheme()` shares the
  theme and `toggleTheme()`.
- **`useMemo`** – totals, monthly totals, chart data, filtered lists and a stable
  context value.
- **`useCallback`** – stable context functions between renders.
- **`useRef`** – chart canvases, input focus, hidden file input and "user changed" flag.

---

## 12. Testing Checklist

- [x] Add income and expense transactions; cards, charts and tables update at once.
- [x] Opening Balance can be set, edited and refreshed; it is never counted as income.
- [x] Current Balance = Opening Balance + Total Income − Total Expenses.
- [x] Monthly totals and savings correct (Opening Balance not included).
- [x] Monthly budget saves per month, restores after refresh and can be edited.
- [x] Budget counts only expenses; income and opening balance are excluded.
- [x] Budget updates after add, edit and delete; it warns at 80% and shows over budget
      above 100%.
- [x] Category colours and icons match across dashboard, history, table, filters, chart
      and transaction form.
- [x] Budget panel and category colours checked in Light and Dark mode.
- [x] Date-wise history: newest date first, daily totals and running balance correct.
- [x] All date presets, search, category/type filters and sorting work.
- [x] Reports: totals, daily table and monthly summary correct.
- [x] Family Support and Gift income categories work with icons.
- [x] Edit keeps id and date; delete asks for confirmation; both persist after refresh.
- [x] Refresh and closing/reopening the browser keep every record, date and balance.
- [x] Light and Dark themes switch at once and are restored after reload.
- [x] Backup export downloads a JSON file; restore validates, asks to confirm and works.
- [x] Bad backup file is rejected with an error message and nothing changes.
- [x] Broken LocalStorage data does not crash the app and is not overwritten at startup.
- [x] Layout checked on desktop (1440 px), tablet (820 px) and mobile (390 px); no
      horizontal overflow.
- [x] No console errors or warnings in normal use.
- [x] Production build passes (`npm run build`).
- [x] Deployed site tested in a browser: load, add, opening balance, refresh, theme,
      edit, delete, backup export and restore.

---

## 13. Author

**Sneha Jaiswal** – Internship Project, FinTrack Personal Expense Tracker.

- GitHub: https://github.com/snehajaiswal0854-ux
- Live site: https://fintrack-moneylog.vercel.app
