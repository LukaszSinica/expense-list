import { changelogData } from "@/lib/changelogs";
import { formatLongDate } from "@/lib/dates";

export default function Changelog() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Changelog</h1>
      <ol className="flex flex-col gap-4">
        {changelogData.map(({ date, changes }) => (
          <li key={date} className="rounded-xl border bg-card p-5">
            <h2 className="mb-2 font-semibold">
              <time dateTime={date}>{formatLongDate(date)}</time>
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}
