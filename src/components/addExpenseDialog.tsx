"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { DateKey } from "@/lib/dates";
import { cleanText, resolveCategory, suggestCategories, type Expense } from "@/lib/expenses";
import { addExpense } from "@/lib/expenseStore";
import { parseAmount } from "@/lib/money";
import { cn } from "@/lib/utils";

interface AddExpenseDialogProps {
  expenses: Expense[];
  defaultDate: DateKey;
  onClose: () => void;
  onAdded: (date: DateKey) => void;
}

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base aria-invalid:border-destructive";

export default function AddExpenseDialog({
  expenses,
  defaultDate,
  onClose,
  onAdded,
}: AddExpenseDialogProps) {
  const [category, setCategory] = useState("");
  const [amountError, setAmountError] = useState(false);
  const [categoryError, setCategoryError] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const cents = parseAmount(String(data.get("amount")));
    const name = resolveCategory(category, expenses);
    const date = String(data.get("date"));

    setAmountError(cents === null);
    setCategoryError(name === "");
    if (cents === null || name === "") {
      const field = cents === null ? "amount" : "category";
      (form.elements.namedItem(field) as HTMLInputElement).focus();
      return;
    }

    const description = cleanText(String(data.get("description")));
    addExpense({ date, category: name, cents, ...(description && { description }) });
    onAdded(date);
  }

  return (
    <Dialog title="Add expense" onClose={onClose}>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="amount" className="mb-1.5 block text-sm font-medium">
            Amount ($)
          </label>
          <input
            id="amount"
            name="amount"
            data-autofocus
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            className={inputClass}
            aria-invalid={amountError}
            aria-describedby={amountError ? "amount-error" : undefined}
            onChange={() => setAmountError(false)}
          />
          {amountError && (
            <p id="amount-error" className="mt-1.5 text-sm text-destructive">
              Enter an amount above zero, such as 12.50.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-medium">
            Category
          </label>
          <input
            id="category"
            name="category"
            autoComplete="off"
            maxLength={40}
            placeholder="Pick one below or type your own"
            className={inputClass}
            value={category}
            aria-invalid={categoryError}
            aria-describedby={categoryError ? "category-error" : undefined}
            onChange={(event) => {
              setCategory(event.target.value);
              setCategoryError(false);
            }}
          />
          {categoryError && (
            <p id="category-error" className="mt-1.5 text-sm text-destructive">
              Pick or type a category.
            </p>
          )}
          <div role="group" aria-label="Suggested categories" className="mt-2 flex flex-wrap gap-2">
            {suggestCategories(expenses).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                aria-pressed={category === suggestion}
                onClick={() => {
                  setCategory(suggestion);
                  setCategoryError(false);
                }}
                className={cn(
                  "max-w-full truncate rounded-full border px-3 py-1.5 text-sm hover:bg-accent",
                  category === suggestion &&
                    "border-primary bg-primary text-primary-foreground hover:bg-primary",
                )}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
            Description <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="description"
            name="description"
            autoComplete="off"
            maxLength={80}
            placeholder="For example, potatoes"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="expense-date" className="mb-1.5 block text-sm font-medium">
            Date
          </label>
          <input
            id="expense-date"
            name="date"
            type="date"
            required
            defaultValue={defaultDate}
            className={inputClass}
          />
        </div>

        <div className="mt-2 flex gap-3">
          <Button type="button" variant="outline" className="h-11 flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="h-11 flex-1">
            Add expense
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
