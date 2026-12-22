export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Ачаалж байна</span>
      <div className="skeleton h-12 w-64 rounded" />
      <div className="skeleton mt-8 h-64 rounded-xl" />
    </div>
  );
}
