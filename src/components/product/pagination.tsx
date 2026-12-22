import Link from "next/link";

/** Хуудасны дугаарууд. Олон болбол дундыг нь товчилно. */
export function Pagination({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages <= 1) return null;
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => pages <= 10 || n === 1 || n === pages || Math.abs(n - page) <= 2);
  return (
    <nav aria-label="Хуудаслалт" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {shown.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - shown[i - 1] > 1 && <span aria-hidden="true">…</span>}
          <Link href={href(n)} aria-label={`${n}-р хуудас`} aria-current={n === page ? "page" : undefined} className={`chip !px-0 tabular-nums ${n === page ? "chip-on" : ""}`}>{n}</Link>
        </span>
      ))}
    </nav>
  );
}
