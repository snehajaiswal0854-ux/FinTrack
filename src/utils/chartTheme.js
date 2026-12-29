// FinTrack – chart theme helper.
// Chart.js draws on a canvas, so it cannot use CSS classes.
// Instead, this helper reads the theme color variables from the page
// and returns plain color strings for the charts to use.

import { getCategorySlug } from './categories.js';

// Slugs that have their own color variables in global.css.
const CATEGORY_SLUGS = [
  'food',
  'groceries',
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

// Distinct fallback colors for categories without a dedicated CSS color.
// Used for dynamically added categories so slices stay distinguishable.
const FALLBACK_COLORS = [
  '#d97a2b',
  '#2a9d8f',
  '#7a57c2',
  '#2a97aa',
  '#cc5a7c',
  '#8d47bd',
  '#c08a20',
  '#3b82c4',
  '#3f8a61',
  '#5b6ac9',
  '#2f9488',
  '#cc5f9c',
  '#75849c',
];

// Read a CSS custom property that is scoped to a `.cat-<slug>` class.
// Because `--cat-accent` is defined on `.cat-*` selectors (and overridden
// in dark mode), we attach a temporary element with that class and read
// its computed value. This keeps the chart colors in sync with the labels.
function readCategoryAccent(slug) {
  if (typeof document === 'undefined') return '';
  const element = document.createElement('span');
  element.className = `cat-${slug}`;
  element.style.display = 'none';
  document.body.appendChild(element);
  const value = getComputedStyle(element).getPropertyValue('--cat-accent').trim();
  document.body.removeChild(element);
  return value;
}

export function getChartTheme() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name) => styles.getPropertyValue(name).trim();

  // One accent color per category, so chart slices match the category labels.
  const categoryColors = {};
  CATEGORY_SLUGS.forEach((slug) => {
    categoryColors[slug] = readCategoryAccent(slug);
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
    palette: FALLBACK_COLORS,
    fallbackPalette: FALLBACK_COLORS,
  };
}