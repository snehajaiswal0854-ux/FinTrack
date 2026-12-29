// FinTrack – category-wise expense breakdown.
// Shows a Chart.js doughnut chart plus a category list with amounts and percentages.
// Only expense transactions are included (see getCategoryBreakdown).

import { useEffect, useMemo, useRef } from 'react';
import { Chart, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';
import { useExpenses } from '../context/ExpenseContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatCurrency, getCategoryBreakdown } from '../utils/calculations.js';
import { getCategoryClass, getCategorySlug } from '../utils/categories.js';
import { getChartTheme } from '../utils/chartTheme.js';
import Icon from './Icon.jsx';

// Register only the Chart.js parts this chart needs.
// The controller draws the doughnut shape, elements draw arcs, plugins add tooltips.
Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

export default function ExpenseChart() {
  const { transactions } = useExpenses();
  const { theme } = useTheme();

  // Palettes come from the CSS variables inside the effect below.
  // The component re-renders on a theme switch, so labels and chart stay in sync.
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  // Group expenses by category, largest first.
  const breakdown = useMemo(() => getCategoryBreakdown(transactions), [transactions]);
  const totalExpense = useMemo(
    () => breakdown.reduce((sum, item) => sum + item.amount, 0),
    [breakdown]
  );

  // Create or rebuild the chart whenever the breakdown changes.
  useEffect(() => {
    if (!canvasRef.current || breakdown.length === 0) return undefined;

    Chart.defaults.font.family = "'Inter', system-ui, sans-serif";

    // Read the colors for the active theme. `theme` is in the dependency list,
    // so the chart is rebuilt with new colors when the user switches themes.
    const colors = getChartTheme();

    chartRef.current = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: {
        labels: breakdown.map((item) => item.category),
        datasets: [
          {
            data: breakdown.map((item) => item.amount),
            backgroundColor: breakdown.map((item, index) => {
              const slug = getCategorySlug(item.category);
              const dedicated =
                slug !== 'other' || item.category.toLowerCase() === 'other'
                  ? colors.categoryColors[slug]
                  : '';
              return dedicated || colors.fallbackPalette[index % colors.fallbackPalette.length];
            }),
            borderColor: colors.sliceBorder,
            borderWidth: 3,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: colors.tooltipBg,
            titleColor: '#ffffff',
            bodyColor: '#e6ece8',
            padding: 12,
            cornerRadius: 10,
            callbacks: {
              label: (context) => {
                const value = context.parsed;
                const percent = totalExpense > 0 ? ((value / totalExpense) * 100).toFixed(1) : 0;
                return ` ${context.label}: ${formatCurrency(value)} (${percent}%)`;
              },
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
  }, [breakdown, totalExpense, theme]);

  return (
    <section className="panel" aria-label="Category-wise expense breakdown">
      <header className="panel__head">
        <div>
          <h2 className="panel__title">Category-wise Expenses</h2>
          <p className="panel__subtitle">Where your money goes</p>
        </div>
        {breakdown.length > 0 && (
          <span className="panel__meta">{formatCurrency(totalExpense)} total</span>
        )}
      </header>

      {breakdown.length === 0 ? (
        <div className="chart-empty">
          <span className="empty-state__icon">
            <Icon name="pie" size={24} />
          </span>
          <p className="empty-state__title">
            {transactions.length === 0 ? 'No transaction data yet.' : 'No expense data yet.'}
          </p>
          <p className="empty-state__text">
            {transactions.length === 0
              ? 'Add your first transaction to see insights.'
              : 'Add an expense transaction to see your category breakdown.'}
          </p>
        </div>
      ) : (
        <>
          <div className="doughnut-wrap">
            <canvas ref={canvasRef} aria-label="Doughnut chart of expenses by category" />
            <div className="doughnut-center" aria-hidden="true">
              <span className="doughnut-center__label">Total spent</span>
              <span className="doughnut-center__value">{formatCurrency(totalExpense)}</span>
            </div>
          </div>

          <ul className="category-list">
            {breakdown.map((item) => {
              const percent = totalExpense > 0 ? (item.amount / totalExpense) * 100 : 0;
              const categoryClass = getCategoryClass(item.category);
              return (
                <li key={item.category} className="category-list__item">
                  <span className={`category-list__icon ${categoryClass}`}>
                    <Icon name={item.category.toLowerCase()} size={15} />
                  </span>
                  <span className={`category-list__name ${categoryClass}`}>{item.category}</span>
                  <span className="category-list__percent">{percent.toFixed(0)}%</span>
                  <span className="category-list__amount">{formatCurrency(item.amount)}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
