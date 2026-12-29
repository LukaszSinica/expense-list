import { isDateKey, type DateKey } from "./dates.ts";

export interface Expense {
  id: string;
  date: DateKey;
  category: string;
  /** What was bought, such as "potatoes". Left out when the user gave none. */
  description?: string;
  /** Whole cents, so that sums stay exact. */
  cents: number;
}

export interface CategoryGroup {
  category: string;
  cents: number;
  expenses: Expense[];
}

export interface DaySummary {
  date: DateKey;
  cents: number;
  topCategory: string;
}

export interface MonthSummary {
  /** "YYYY-MM" */
  month: string;
  cents: number;
  days: DaySummary[];
}

const DEFAULT_CATEGORIES = ["Groceries", "Food", "Fuel", "Bills", "Transport"];

/** The description, or the category when there is none. */
export const expenseLabel = ({ description, category }: Expense) => description || category;

export const cleanText = (input: string) => input.trim().replace(/\s+/g, " ");

export const sumCents = (items: { cents: number }[]) =>
  items.reduce((sum, item) => sum + item.cents, 0);

/** Groups expenses by category, the most expensive first. */
export function groupByCategory(expenses: Expense[]): CategoryGroup[] {
  const groups = new Map<string, Expense[]>();
  for (const expense of expenses) {
    const group = groups.get(expense.category);
    if (group) group.push(expense);
    else groups.set(expense.category, [expense]);
  }
  return Array.from(groups, ([category, items]) => ({
    category,
    cents: sumCents(items),
    expenses: items,
  })).sort((a, b) => b.cents - a.cents);
}

/** Summarizes expenses by month and day, the newest first. */
export function summarizeHistory(expenses: Expense[]): MonthSummary[] {
  const days = new Map<DateKey, Expense[]>();
  for (const expense of expenses) {
    const day = days.get(expense.date);
    if (day) day.push(expense);
    else days.set(expense.date, [expense]);
  }

  const months = new Map<string, DaySummary[]>();
  for (const date of [...days.keys()].sort().reverse()) {
    const items = days.get(date)!;
    const summary = {
      date,
      cents: sumCents(items),
      topCategory: groupByCategory(items)[0].category,
    };
    const month = date.slice(0, 7);
    const group = months.get(month);
    if (group) group.push(summary);
    else months.set(month, [summary]);
  }

  return Array.from(months, ([month, summaries]) => ({
    month,
    cents: sumCents(summaries),
    days: summaries,
  }));
}

/** The user's most used categories, topped up with defaults. */
export function suggestCategories(expenses: Expense[], limit = 5): string[] {
  const counts = new Map<string, number>();
  for (const { category } of expenses) {
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  const suggestions = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)!);
  const known = new Set(suggestions.map((category) => category.toLowerCase()));
  for (const category of DEFAULT_CATEGORIES) {
    if (!known.has(category.toLowerCase())) suggestions.push(category);
  }
  return suggestions.slice(0, limit);
}

/** Trims the name and reuses the spelling of an existing category ("food" becomes "Food"). */
export function resolveCategory(input: string, expenses: Expense[]): string {
  const name = cleanText(input);
  const key = name.toLowerCase();
  const match =
    expenses.find((expense) => expense.category.toLowerCase() === key)?.category ??
    DEFAULT_CATEGORIES.find((category) => category.toLowerCase() === key);
  return match ?? name;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isExpense = (value: unknown): value is Expense =>
  isRecord(value) &&
  typeof value.id === "string" &&
  isDateKey(value.date) &&
  typeof value.category === "string" &&
  (value.description === undefined || typeof value.description === "string") &&
  Number.isSafeInteger(value.cents);

export const readExpenses = (data: unknown): Expense[] =>
  Array.isArray(data) ? data.filter(isExpense) : [];

const toCents = (amount: unknown) =>
  typeof amount === "number" && Number.isFinite(amount) ? Math.round(amount * 100) : 0;

/**
 * Converts the first storage format, { date: { category: { amount, expenseItems } } }.
 *
 * That version could overwrite an item when one was added after a deletion, while the
 * category total stayed right. The missing difference is restored as a separate expense.
 */
export function migrateLegacyExpenses(data: unknown): Expense[] {
  const expenses: Expense[] = [];
  if (!isRecord(data)) return expenses;

  for (const [date, categories] of Object.entries(data)) {
    if (!isDateKey(date) || !isRecord(categories)) continue;
    for (const [category, details] of Object.entries(categories)) {
      if (!isRecord(details)) continue;
      const add = (key: string, cents: number) =>
        expenses.push({ id: `legacy-${date}-${category}-${key}`, date, category, cents });

      let itemsTotal = 0;
      const items = isRecord(details.expenseItems) ? details.expenseItems : {};
      for (const [key, item] of Object.entries(items)) {
        const cents = isRecord(item) ? toCents(item.amount) : 0;
        if (cents === 0) continue;
        itemsTotal += cents;
        add(key, cents);
      }
      const missing = toCents(details.amount) - itemsTotal;
      if (missing > 0) add("restored", missing);
    }
  }
  return expenses;
}
