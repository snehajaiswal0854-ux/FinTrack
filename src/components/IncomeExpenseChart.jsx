// FinTrack – income vs expenses bar chart for the last 6 months.
// Bars are grouped per month so income and spending can be compared directly.

import { useEffect, useMemo, useRef } from 'react';
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { useExpenses } from '../context/ExpenseContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { getChartTheme } from '../utils/chartTheme.js';
import {
  formatCompactCurrency,
  formatCurrency,
  getMonthlySeries,
} from '../utils/calculations.js';
import Icon from './Icon.jsx';

// Register only the Chart.js parts this chart needs.
// The controller draws the bars, scales handle the axes, plugins add tooltips and legend.
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const MONTH_COUNT = 6;

export default function IncomeExpenseChart() {
  const { transactions } = useExpenses();
  const { theme } = useTheme();
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  // Income and expense totals for each of the last 6 months.
  const monthlySeries = useMemo(() => getMonthlySeries(transactions, MONTH_COUNT), [transactions]);

  // True when at least one of those months has a transaction.
  const hasData = monthlySeries.some((month) => month.income > 0 || month.expense > 0);

  // Create or rebuild the chart whenever the monthly totals change.
  useEffect(() => {
    if (!canvasRef.current || !hasData) return undefined;

    Chart.defaults.font.family = "'Inter', system-ui, sans-serif";

    // Read the colors for the active theme. `theme` is in the dependency list,
    // so the chart is rebuilt with new colors when the user switches themes.
    const colors = getChartTheme();

    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: monthlySeries.map((month) => month.label),
        datasets: [
          {
            label: 'Income',
            data: monthlySeries.map((month) => month.income),
            backgroundColor: colors.income,
            hoverBackgroundColor: colors.incomeHover,
            borderRadius: 6,
            maxBarThickness: 22,
          },
          {
            label: 'Expenses',
            data: monthlySeries.map((month) => month.expense),
            backgroundColor: colors.expense,
            hoverBackgroundColor: colors.expenseHover,
            borderRadius: 6,
            maxBarThickness: 22,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              boxHeight: 8,
              padding: 18,
              color: colors.legend,
              font: { size: 12 },
            },
          },
          tooltip: {
            backgroundColor: colors.tooltipBg,
            titleColor: '#ffffff',
            bodyColor: '#e6ece8',
            padding: 12,
            cornerRadius: 10,
            usePointStyle: true,
            callbacks: {
              label: (context) => ` ${context.dataset.label}: ${formatCurrency(context.parsed.y)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { color: colors.tick, font: { size: 11.5 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: colors.grid },
            border: { display: false },
            ticks: {
              color: colors.tick,
              padding: 8,
              font: { size: 11.5 },
              maxTicksLimit: 6,
              // Short labels such as "₹20k" keep the axis tidy.
              callback: (value) => formatCompactCurrency(value),
            },
          },
        },
      },
    });

    // Clean up when the component unmounts or the data changes.
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [monthlySeries, hasData, theme]);

  return (
    <section className="panel" aria-label="Income vs expenses chart">
      <header className="panel__head">
        <div>
          <h2 className="panel__title">Income vs Expenses</h2>
          <p className="panel__subtitle">Last {MONTH_COUNT} months</p>
        </div>
      </header>

      {hasData ? (
        <div className="chart-box">
          <canvas ref={canvasRef} aria-label="Bar chart comparing monthly income and expenses" />
        </div>
      ) : (
        <div className="chart-empty">
          <span className="empty-state__icon">
            <Icon name="bars" size={24} />
          </span>
          <p className="empty-state__title">No transaction data yet.</p>
          <p className="empty-state__text">
            Add your first transaction to see insights.
          </p>
        </div>
      )}
    </section>
  );
}
