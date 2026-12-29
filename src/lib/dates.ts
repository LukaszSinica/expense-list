/** A local calendar day as "YYYY-MM-DD", the value format of <input type="date">. */
export type DateKey = string;

const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function toDateKey(date: Date): DateKey {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const getToday = (): DateKey => toDateKey(new Date());

function parseDateKey(key: DateKey): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function isDateKey(value: unknown): value is DateKey {
  return (
    typeof value === "string" &&
    DATE_KEY.test(value) &&
    toDateKey(parseDateKey(value)) === value
  );
}

export function shiftDate(key: DateKey, days: number): DateKey {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

const longDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});
const shortDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});
const monthAndYear = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

export const formatLongDate = (key: DateKey) => longDate.format(parseDateKey(key));
export const formatShortDate = (key: DateKey) => shortDate.format(parseDateKey(key));
export const formatMonth = (key: DateKey) => monthAndYear.format(parseDateKey(key));
