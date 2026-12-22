export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Ачаалж байна</span>
      <div className="skeleton h-10 w-56 rounded" />
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28 rounded-xl" />)}</div>
      <div className="skeleton mt-6 h-80 rounded-xl" />
    </div>
  );
}
