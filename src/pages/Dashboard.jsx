// FinTrack – dashboard page: greeting, summary cards, charts and recent activity.

import { useMemo, useState } from 'react';
import { useExpenses } from '../context/ExpenseContext.jsx';
import SummaryCard from '../components/SummaryCard.jsx';
import RecentTransactions from '../components/RecentTransactions.jsx';
import ExpenseChart from '../components/ExpenseChart.jsx';
import IncomeExpenseChart from '../components/IncomeExpenseChart.jsx';
import OpeningBalanceModal from '../components/OpeningBalanceModal.jsx';
import MonthlyBudget from '../components/MonthlyBudget.jsx';
import Icon from '../components/Icon.jsx';
import {
  formatCurrency,
  getMonthlyTotals,
  getTotals,
  sortTransactionsByDate,
} from '../utils/calculations.js';

// Greeting based on the time of day.
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard({ onAdd, onViewAll, onViewExpenseStatement }) {
  const { transactions, openingBalance } = useExpenses();
  const [openingModalOpen, setOpeningModalOpen] = useState(false);

  // All totals are calculated from real transactions and update automatically.
  // useMemo only recalculates when the transactions list or opening balance changes.
  // Current Balance = Opening Balance + Total Income - Total Expenses
  const totals = useMemo(
    () => getTotals(transactions, openingBalance),
    [transactions, openingBalance]
  );
  const monthly = useMemo(() => getMonthlyTotals(transactions), [transactions]);
  const recentTransactions = useMemo(
    () => sortTransactionsByDate(transactions, 'newest').slice(0, 5),
    [transactions]
  );

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const monthLabel = new Date().toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="dashboard">
      {/* Welcome banner with the date and the quick add button */}
      <section className="hero">
        <div className="hero__content">
          <p className="hero__eyebrow">Overview</p>
          <h1>{getGreeting()}, welcome back.</h1>
          <p className="hero__date">
            <Icon name="calendar" size={16} />
            {todayLabel}
          </p>
          <p className="hero__text">Here is how your money is doing in {monthLabel}.</p>
        </div>
        <button type="button" className="btn btn--primary hero__cta" onClick={onAdd}>
          <Icon name="plus" size={18} />
          Quick Add Transaction
        </button>
      </section>

      {/* Six summary cards: lifetime totals and current-month figures */}
      <section className="summary-grid" aria-label="Financial summary">
        <SummaryCard
          label="Total Income"
          value={formatCurrency(totals.totalIncome)}
          icon="arrowDownLeft"
          tone="income"
          hint="All time"
        />
        <SummaryCard
          label="Total Expenses"
          value={formatCurrency(totals.totalExpenses)}
          icon="arrowUpRight"
          tone="expense"
          hint="All time"
        />
        <SummaryCard
          label="Current Balance"
          value={formatCurrency(totals.currentBalance)}
          icon="wallet"
          tone="balance"
          hint={`Opening balance ${formatCurrency(openingBalance)} + income − expenses`}
          negative={totals.currentBalance < 0}
          action={
            <button
              type="button"
              className="opening-balance-btn"
              onClick={() => setOpeningModalOpen(true)}
            >
              <Icon name="edit" size={13} />
              Set Opening Balance
            </button>
          }
        />
        <SummaryCard
          label="Monthly Income"
          value={formatCurrency(monthly.monthlyIncome)}
          icon="calendar"
          tone="income"
          hint={monthLabel}
        />
        <SummaryCard
          label="Monthly Expenses"
          value={formatCurrency(monthly.monthlyExpenses)}
          icon="receipt"
          tone="expense"
          hint={monthLabel}
        />
        <SummaryCard
          label="Monthly Savings"
          value={formatCurrency(monthly.monthlySavings)}
          icon="coins"
          tone="savings"
          hint={`${monthLabel} · income − expenses`}
          negative={monthly.monthlySavings < 0}
        />
      </section>

      {/* Monthly spending limit with progress, saved separately for each month */}
      <MonthlyBudget />

      {/* Quick access to the Expense Statement */}
      <section className="panel section-gap" aria-label="Expense statement">
        <header className="panel__head">
          <div>
            <h2 className="panel__title">Expense Statement</h2>
            <p className="panel__subtitle">Understand where your money goes.</p>
          </div>
          <button
            type="button"
            className="btn btn--primary"
            onClick={onViewExpenseStatement}
          >
            <Icon name="bars" size={16} />
            View Expense Statement
          </button>
        </header>
        <p className="expense-statement-card__text">
          Generate a statement for any month or custom date range, with category
          breakdown, daily totals and a downloadable PDF.
        </p>
      </section>

      {/* Charts: monthly comparison and category breakdown */}
      <section className="charts-grid" aria-label="Financial charts">
        <IncomeExpenseChart />
        <ExpenseChart />
      </section>

      {/* Recent transactions */}
      <section className="panel section-gap" aria-label="Recent transactions">
        <header className="panel__head">
          <div>
            <h2 className="panel__title">Recent Transactions</h2>
            <p className="panel__subtitle">Your latest 5 entries</p>
          </div>
          <button type="button" className="link-btn" onClick={onViewAll}>
            View all
            <Icon name="chevronRight" size={16} />
          </button>
        </header>
        <RecentTransactions transactions={recentTransactions} onAdd={onAdd} />
      </section>

      {/* Modal to view or change the Opening Balance */}
      <OpeningBalanceModal
        open={openingModalOpen}
        onClose={() => setOpeningModalOpen(false)}
      />
    </div>
  );
}
