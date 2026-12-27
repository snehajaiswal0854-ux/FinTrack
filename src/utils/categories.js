// FinTrack – category list shared by forms, filters and charts.

// Categories used for expense transactions.
export const EXPENSE_CATEGORIES = [
  'Food',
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
