"use client";

import { ChevronDown, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { expenseLabel, type CategoryGroup, type Expense } from "@/lib/expenses";
import { formatCents } from "@/lib/money";
import { cn } from "@/lib/utils";

interface CategoryRowProps {
  group: CategoryGroup;
  dayCents: number;
  onRemove: (expenses: Expense[]) => void;
}

export default function CategoryRow({ group, dayCents, onRemove }: CategoryRowProps) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const { category, cents, expenses } = group;
  const descriptions = expenses.flatMap(({ description }) => description ?? []).join(", ");
  const share = dayCents > 0 ? Math.min(100, Math.max(0, (cents / dayCents) * 100)) : 0;

  return (
    <li>
      <div className="flex items-center gap-1 pr-2">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded(!expanded)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-lg py-3 pl-4 text-left"
        >
          <ChevronDown
            aria-hidden
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              !expanded && "-rotate-90",
            )}
          />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-3">
              <span className="truncate font-medium">{category}</span>
              <span className="font-semibold tabular-nums">{formatCents(cents)}</span>
            </span>
            {descriptions && (
              <span className="block truncate text-sm text-muted-foreground">{descriptions}</span>
            )}
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-chart"
                style={{ width: `${share}%` }}
              />
            </span>
          </span>
        </button>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 text-muted-foreground hover:text-destructive"
          aria-label={`Delete all ${category} expenses from this day`}
          onClick={() => onRemove(expenses)}
        >
          <Trash2 />
        </Button>
      </div>
      <ul id={detailsId} hidden={!expanded} className="pb-2">
        {expenses.map((expense) => (
          <li key={expense.id} className="flex items-center gap-1 pr-2 pl-11 text-sm">
            <span className="min-w-0 flex-1 break-words text-muted-foreground">
              {expenseLabel(expense)}
            </span>
            <span className="tabular-nums">{formatCents(expense.cents)}</span>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 text-muted-foreground hover:text-destructive"
              aria-label={`Delete ${expenseLabel(expense)}, ${formatCents(expense.cents)}`}
              onClick={() => onRemove([expense])}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
    </li>
  );
}
