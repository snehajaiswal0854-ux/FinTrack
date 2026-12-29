// FinTrack – category list shared by forms, filters and charts.

// Categories used for expense transactions.
export const EXPENSE_CATEGORIES = [
  'Food',
  'Groceries',
  'Travel',
  'Shopping',
  'Bills',
  'Education',
  'Healthcare',
  'Entertainment',
  'Rent',
  'Other',
];

// Categories used for income transactions.
export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Family Support', 'Gift', 'Other'];

// Every category once, used by the category filter on the Transactions page.
export const ALL_CATEGORIES = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])];

// Return the categories that are valid for the given transaction type.
export function getCategoriesForType(type) {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

// Slugs used by the color styles in global.css (for example "family-support").
const KNOWN_CATEGORY_SLUGS = new Set([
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
]);

// Turn a category label into its style slug. Unknown labels use "other".
export function getCategorySlug(category) {
  const slug = String(category || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-');
  return KNOWN_CATEGORY_SLUGS.has(slug) ? slug : 'other';
}

// Class name that gives an element the category colors, for example "cat-food".
export function getCategoryClass(category) {
  return `cat-${getCategorySlug(category)}`;
}
