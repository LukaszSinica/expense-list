"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import ThemeToggler from "./themeToggler";

const links = [
  { href: "/history", label: "History" },
  { href: "/changelog", label: "Changelog" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="flex items-center justify-between gap-2 py-4">
      <Link href="/" className="rounded-md py-2 text-xl font-bold">
        Expenses
      </Link>
      <nav aria-label="Main" className="flex items-center gap-1">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={cn(
              "rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:px-3",
              pathname === href && "bg-secondary text-foreground",
            )}
          >
            {label}
          </Link>
        ))}
        <ThemeToggler />
      </nav>
    </header>
  );
}
