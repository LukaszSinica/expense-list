# Expense tracker

Records daily spending by category and shows its history. The data stays in the browser's
`localStorage`, so no account is needed.

Live: <https://expense-list-rho.vercel.app>

Built with Next.js, React, TypeScript and Tailwind CSS.

## Development

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run build`     | Production build                              |
| `npm run lint`      | ESLint                                        |
| `npm run typecheck` | TypeScript                                    |
| `npm test`          | Unit tests (Node.js 22.18 or newer)           |

## Structure

- `src/lib/expenses.ts`: the data model, grouping, and migration of data saved by the first version
- `src/lib/expenseStore.ts`: the `localStorage` store, kept in sync between tabs
- `src/components/dayView.tsx`: one day's expenses
- `src/components/history.tsx`: totals by day and month
