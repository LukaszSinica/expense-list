import assert from "node:assert/strict";
import { test } from "node:test";
import { isDateKey, shiftDate, toDateKey } from "./dates.ts";
import {
  expenseLabel,
  groupByCategory,
  migrateLegacyExpenses,
  readExpenses,
  resolveCategory,
  suggestCategories,
  sumCents,
  summarizeHistory,
  type Expense,
} from "./expenses.ts";
import { formatCents, parseAmount } from "./money.ts";

const expense = (date: string, category: string, cents: number): Expense => ({
  id: `${date}-${category}-${cents}`,
  date,
  category,
  cents,
});

test("parses amounts with a dot or a comma and rejects the rest", () => {
  assert.equal(parseAmount("12"), 1200);
  assert.equal(parseAmount("12,50"), 1250);
  assert.equal(parseAmount(" 1 200.5 "), 120050);
  assert.equal(parseAmount("1.15"), 115);
  for (const input of ["", "0", "-5", "abc", "1.234", "1,200.50", "1e5", "."]) {
    assert.equal(parseAmount(input), null, input);
  }
  assert.equal(formatCents(120050), "$1,200.50");
});

test("uses the local calendar day, also just after midnight", () => {
  assert.equal(toDateKey(new Date(2026, 0, 1, 0, 30)), "2026-01-01");
});

test("moves across months, leap days and clock changes", () => {
  assert.equal(shiftDate("2026-01-01", -1), "2025-12-31");
  assert.equal(shiftDate("2028-02-28", 1), "2028-02-29");
  assert.equal(shiftDate("2026-03-29", 1), "2026-03-30");
  assert.equal(shiftDate("2026-10-25", 1), "2026-10-26");
});

test("validates dates", () => {
  assert.ok(isDateKey("2026-12-29"));
  for (const value of ["2026-02-30", "2026-1-1", "", null]) assert.ok(!isDateKey(value));
});

test("groups categories with exact sums, the most expensive first", () => {
  const groups = groupByCategory([
    expense("2026-12-29", "Food", 1010),
    expense("2026-12-29", "Fuel", 12000),
    expense("2026-12-29", "Food", 2020),
  ]);
  assert.deepEqual(
    groups.map(({ category, cents, expenses }) => [category, cents, expenses.length]),
    [["Fuel", 12000, 1], ["Food", 3030, 2]],
  );
});

test("summarizes history by month and day, the newest first", () => {
  const months = summarizeHistory([
    expense("2026-11-30", "Food", 100),
    expense("2026-12-01", "Food", 200),
    expense("2026-12-02", "Fuel", 300),
    expense("2026-12-02", "Food", 400),
  ]);
  assert.deepEqual(months, [
    {
      month: "2026-12",
      cents: 900,
      days: [
        { date: "2026-12-02", cents: 700, topCategory: "Food" },
        { date: "2026-12-01", cents: 200, topCategory: "Food" },
      ],
    },
    {
      month: "2026-11",
      cents: 100,
      days: [{ date: "2026-11-30", cents: 100, topCategory: "Food" }],
    },
  ]);
});

test("suggests used categories first and reuses their spelling", () => {
  const expenses = [
    expense("2026-12-01", "Books", 1),
    expense("2026-12-02", "food", 1),
    expense("2026-12-03", "food", 2),
  ];
  assert.deepEqual(suggestCategories(expenses, 4), ["food", "Books", "Groceries", "Fuel"]);
  assert.equal(resolveCategory("  FOOD ", expenses), "food");
  assert.equal(resolveCategory("fuel", []), "Fuel");
  assert.equal(resolveCategory("New  one", []), "New one");
});

test("migrates the first storage format and restores overwritten items", () => {
  const migrated = migrateLegacyExpenses({
    "2026-12-28": {
      Food: { amount: 30.3, entries: 2, expenseItems: { 0: { amount: 10.1 }, 1: { amount: 20.2 } } },
      // 10 and 20 were added, 10 was deleted, and adding 5 overwrote 20.
      Fuel: { amount: 25, entries: 2, expenseItems: { 1: { amount: 5 } } },
    },
  });
  assert.deepEqual(
    migrated.map(({ category, cents }) => [category, cents]),
    [["Food", 1010], ["Food", 2020], ["Fuel", 500], ["Fuel", 2000]],
  );
  assert.equal(sumCents(migrated), 5530);
  assert.equal(new Set(migrated.map(({ id }) => id)).size, 4);
});

test("ignores malformed saved data", () => {
  for (const data of [null, [], "x", { "not-a-date": {} }, { "2026-12-28": { Food: null } }]) {
    assert.deepEqual(migrateLegacyExpenses(data), []);
  }
  const valid = expense("2026-12-29", "Food", 100);
  assert.deepEqual(readExpenses([valid, null, { ...valid, cents: null }]), [valid]);
  assert.deepEqual(readExpenses({}), []);
});

test("keeps descriptions and falls back to the category", () => {
  const plain = expense("2026-12-29", "Groceries", 100);
  const described = { ...plain, id: "2", description: "potatoes" };
  assert.deepEqual(readExpenses([plain, described, { ...plain, description: 5 }]), [plain, described]);
  assert.equal(expenseLabel(plain), "Groceries");
  assert.equal(expenseLabel(described), "potatoes");
});
