// FinTrack – chart theme helper.
// Chart.js draws on a canvas, so it cannot use CSS classes.
// Instead, this helper reads the theme color variables from the page
// and returns plain color strings for the charts to use.

import { getCategorySlug } from './categories.js';

// Slugs that have their own color variables in global.css.
const CATEGORY_SLUGS = [
  'food',
  'travel',
  'shopping',
  'education',
  'healthcare',
  'entertainment',
  'bills',
  'rent',
  'salary',
  'freelance',
  'family-support',
  'gift',
  'other',
];

export function getChartTheme() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name) => styles.getPropertyValue(name).trim();

  // One accent color per category, so chart slices match the category labels.
  const categoryColors = {};
  CATEGORY_SLUGS.forEach((slug) => {
    categoryColors[slug] = read(`--cat-${slug}-accent`);
  });

  return {
    categoryColors,
    grid: read('--chart-grid'),
    tick: read('--chart-tick'),
    legend: read('--chart-legend'),
    tooltipBg: read('--chart-tooltip-bg'),
    income: read('--chart-income'),
    incomeHover: read('--chart-income-hover'),
    expense: read('--chart-expense'),
    expenseHover: read('--chart-expense-hover'),
    sliceBorder: read('--chart-slice-border'),
    palette: [
      read('--chart-1'),
      read('--chart-2'),
      read('--chart-3'),
      read('--chart-4'),
      read('--chart-5'),
      read('--chart-6'),
      read('--chart-7'),
      read('--chart-8'),
      read('--chart-9'),
    ],
  };
}
