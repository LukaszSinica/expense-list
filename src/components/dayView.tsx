"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatLongDate, getToday, isDateKey, shiftDate, type DateKey } from "@/lib/dates";
import { expenseLabel, groupByCategory, sumCents, type Expense } from "@/lib/expenses";
import { removeExpenses, restoreExpenses, useExpenses } from "@/lib/expenseStore";
import { formatCents } from "@/lib/money";
import AddExpenseDialog from "./addExpenseDialog";
import CategoryRow from "./categoryRow";
import LoadingCards from "./loadingCards";
import StorageWarning from "./storageWarning";
import UndoToast from "./undoToast";

const selectDate = (date: DateKey) =>
  window.history.replaceState(null, "", date === getToday() ? "/" : `/?date=${date}`);

export default function DayView() {
  const state = useExpenses();
  return state ? <Day expenses={state.expenses} saved={state.saved} /> : <LoadingCards />;
}

function Day({ expenses, saved }: { expenses: Expense[]; saved: boolean }) {
  const dateParam = useSearchParams().get("date");
  const today = getToday();
  const date = isDateKey(dateParam) ? dateParam : today;

  const [adding, setAdding] = useState(false);
  const [removed, setRemoved] = useState<Expense[] | null>(null);
  const dismissUndo = useCallback(() => setRemoved(null), []);

  const { groups, total, count } = useMemo(() => {
    const dayExpenses = expenses.filter((expense) => expense.date === date);
    return {
      groups: groupByCategory(dayExpenses),
      total: sumCents(dayExpenses),
      count: dayExpenses.length,
    };
  }, [expenses, date]);

  function remove(items: Expense[]) {
    removeExpenses(items);
    setRemoved(items);
  }

  return (
    <>
      {!saved && <StorageWarning />}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="size-10"
          aria-label="Previous day"
          onClick={() => selectDate(shiftDate(date, -1))}
        >
          <ChevronLeft />
        </Button>
        <input
          type="date"
          aria-label="Day to show"
          value={date}
          onChange={(event) => {
            if (isDateKey(event.target.value)) selectDate(event.target.value);
          }}
          className="h-10 min-w-0 flex-1 rounded-md border bg-card px-3 text-base sm:flex-none sm:text-sm"
        />
        <Button
          variant="outline"
          size="icon"
          className="size-10"
          aria-label="Next day"
          onClick={() => selectDate(shiftDate(date, 1))}
        >
          <ChevronRight />
        </Button>
        {date !== today && (
          <Button variant="ghost" className="h-10" onClick={() => selectDate(today)}>
            Today
          </Button>
        )}
      </div>

      <section className="mb-4 flex flex-wrap items-end justify-between gap-4 rounded-xl border bg-card p-5">
        <div>
          <h1 className="text-sm text-muted-foreground">{formatLongDate(date)}</h1>
          <p className="mt-1 text-4xl font-bold tabular-nums">{formatCents(total)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {count === 0
              ? "Nothing spent"
              : `Spent in ${count} ${count === 1 ? "expense" : "expenses"}`}
          </p>
        </div>
        <Button className="h-11 w-full sm:w-auto" onClick={() => setAdding(true)}>
          <Plus /> Add expense
        </Button>
      </section>

      {groups.length > 0 ? (
        <ul className="divide-y rounded-xl border bg-card">
          {groups.map((group) => (
            <CategoryRow
              key={`${date}-${group.category}`}
              group={group}
              dayCents={total}
              onRemove={remove}
            />
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed px-5 py-12 text-center text-muted-foreground">
          No expenses on this day yet.
        </p>
      )}

      <div role="status" className="sticky bottom-4 mt-auto pt-4">
        {removed && (
          <UndoToast
            key={removed[0].id}
            message={
              removed.length === 1
                ? `Deleted ${expenseLabel(removed[0])}, ${formatCents(removed[0].cents)}`
                : `Deleted ${removed.length} ${removed[0].category} expenses`
            }
            onUndo={() => {
              restoreExpenses(removed);
              setRemoved(null);
            }}
            onDismiss={dismissUndo}
          />
        )}
      </div>

      {adding && (
        <AddExpenseDialog
          expenses={expenses}
          defaultDate={date}
          onClose={() => setAdding(false)}
          onAdded={(addedDate) => {
            setAdding(false);
            selectDate(addedDate);
          }}
        />
      )}
    </>
  );
}
