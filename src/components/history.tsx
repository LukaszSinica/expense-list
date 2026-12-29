"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { formatMonth, formatShortDate } from "@/lib/dates";
import { summarizeHistory, type Expense } from "@/lib/expenses";
import { clearExpenses, useExpenses } from "@/lib/expenseStore";
import { formatCents } from "@/lib/money";
import LoadingCards from "./loadingCards";
import StorageWarning from "./storageWarning";

export default function History() {
  const state = useExpenses();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">History</h1>
      {state && !state.saved && <StorageWarning />}
      {state ? <Months expenses={state.expenses} /> : <LoadingCards />}
    </>
  );
}

function Months({ expenses }: { expenses: Expense[] }) {
  const months = useMemo(() => summarizeHistory(expenses), [expenses]);
  const [confirming, setConfirming] = useState(false);

  if (months.length === 0) {
    return (
      <p className="rounded-xl border border-dashed px-5 py-12 text-center text-muted-foreground">
        No expenses yet.{" "}
        <Link href="/" className="font-medium text-foreground underline underline-offset-4">
          Add the first one
        </Link>
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        {months.map(({ month, cents, days }) => (
          <section key={month} aria-labelledby={`month-${month}`}>
            <div className="mb-2 flex items-baseline justify-between gap-3 px-1">
              <h2 id={`month-${month}`} className="font-semibold">
                {formatMonth(days[0].date)}
              </h2>
              <span className="font-semibold tabular-nums">{formatCents(cents)}</span>
            </div>
            <ul className="divide-y rounded-xl border bg-card">
              {days.map((day) => (
                <li key={day.date}>
                  <Link
                    href={`/?date=${day.date}`}
                    prefetch={false}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-accent"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{formatShortDate(day.date)}</span>
                      <span className="block truncate text-sm text-muted-foreground">
                        Most on {day.topCategory}
                      </span>
                    </span>
                    <span className="tabular-nums">{formatCents(day.cents)}</span>
                    <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <Button
        variant="outline"
        className="mt-8 h-11 self-start text-destructive hover:text-destructive"
        onClick={() => setConfirming(true)}
      >
        Delete all expenses
      </Button>

      {confirming && (
        <Dialog title="Delete all expenses?" onClose={() => setConfirming(false)}>
          <p className="text-sm text-muted-foreground">
            This deletes {expenses.length === 1 ? "1 expense" : `all ${expenses.length} expenses`}{" "}
            from this browser. You can&apos;t undo it.
          </p>
          <div className="mt-6 flex gap-3">
            <Button
              data-autofocus
              variant="outline"
              className="h-11 flex-1"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </Button>
            <Button
              className="h-11 flex-1 bg-red-700 text-white hover:bg-red-800"
              onClick={() => {
                clearExpenses();
                setConfirming(false);
              }}
            >
              Delete all
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
