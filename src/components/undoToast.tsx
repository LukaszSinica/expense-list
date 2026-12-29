"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

interface UndoToastProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
}

const VISIBLE_MS = 8000;

/** Give it a new key for each message, so that the timer starts again. */
export default function UndoToast({ message, onUndo, onDismiss }: UndoToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-primary py-2 pr-2 pl-4 text-sm text-primary-foreground shadow-lg">
      <span className="min-w-0 truncate">{message}</span>
      <Button
        variant="ghost"
        className="font-semibold underline underline-offset-4 hover:bg-transparent hover:text-primary-foreground dark:hover:bg-transparent"
        onClick={onUndo}
      >
        Undo
      </Button>
    </div>
  );
}
