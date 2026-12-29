export default function LoadingCards() {
  return (
    <div role="status" aria-label="Loading expenses" className="flex flex-col gap-4">
      <div className="h-10 rounded-lg bg-muted motion-safe:animate-pulse" />
      <div className="h-28 rounded-xl bg-muted motion-safe:animate-pulse" />
      <div className="h-48 rounded-xl bg-muted motion-safe:animate-pulse" />
    </div>
  );
}
