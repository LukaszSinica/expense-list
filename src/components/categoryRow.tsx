"use client";

import { ChevronDown, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CategoryGroup, Expense } from "@/lib/expenses";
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
            <span className="mt-1.5 flex items-center gap-3">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-chart"
                  style={{ width: `${share}%` }}
                />
              </span>
              <span className="w-14 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
                {expenses.length} {expenses.length === 1 ? "entry" : "entries"}
              </span>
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
        {expenses.map((expense, index) => (
          <li key={expense.id} className="flex items-center gap-1 pr-2 pl-11 text-sm">
            <span className="flex-1 text-muted-foreground">Entry {index + 1}</span>
            <span className="tabular-nums">{formatCents(expense.cents)}</span>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 text-muted-foreground hover:text-destructive"
              aria-label={`Delete ${category} entry ${index + 1}, ${formatCents(expense.cents)}`}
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
