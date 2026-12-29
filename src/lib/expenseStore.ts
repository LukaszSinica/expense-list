"use client";

import { useSyncExternalStore } from "react";
import { migrateLegacyExpenses, readExpenses, type Expense } from "./expenses";

const STORAGE_KEY = "expenses-v2";
const LEGACY_STORAGE_KEY = "expenses";

interface ExpenseState {
  expenses: Expense[];
  /** False when the browser refused to store the last change. */
  saved: boolean;
}

let state: ExpenseState | null = null;
const listeners = new Set<() => void>();

function load(): Expense[] {
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    if (current !== null) return readExpenses(JSON.parse(current));
    return migrateLegacyExpenses(JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) ?? "null"));
  } catch (error) {
    console.error("Could not read saved expenses", error);
    return [];
  }
}

const getSnapshot = () => (state ??= { expenses: load(), saved: true });
const getServerSnapshot = () => null;

function publish(next: ExpenseState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function save(expenses: Expense[]) {
  let saved = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error("Could not save expenses", error);
    saved = false;
  }
  publish({ expenses, saved });
}

// Another tab changed the data. The key is null when the whole storage was cleared.
function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY || event.key === null) {
    publish({ expenses: load(), saved: true });
  }
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", onStorage);
      // Changes made while nobody listens would be missed, so read again next time.
      if (state?.saved) state = null;
    }
  };
}

const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function addExpense(expense: Omit<Expense, "id">) {
  save([...getSnapshot().expenses, { ...expense, id: createId() }]);
}

export function removeExpenses(removed: Expense[]) {
  const ids = new Set(removed.map(({ id }) => id));
  save(getSnapshot().expenses.filter(({ id }) => !ids.has(id)));
}

export function restoreExpenses(removed: Expense[]) {
  const { expenses } = getSnapshot();
  const ids = new Set(expenses.map(({ id }) => id));
  save([...expenses, ...removed.filter(({ id }) => !ids.has(id))]);
}

export function clearExpenses() {
  save([]);
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // save() has already reported that storage is unavailable.
  }
}

/** Null until the browser's data is available: on the server and during hydration. */
export const useExpenses = () =>
  useSyncExternalStore<ExpenseState | null>(subscribe, getSnapshot, getServerSnapshot);
