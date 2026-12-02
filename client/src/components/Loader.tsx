export default function Loader() {
  return (
    <div role="status" className="flex w-full justify-center py-16">
      <span className="size-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
