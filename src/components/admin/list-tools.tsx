import Link from "next/link";

export function AdminSearch({ action, q, placeholder, hidden = {} }: { action: string; q: string; placeholder: string; hidden?: Record<string, string> }) {
  return (
    <form action={action} role="search" className="mt-5 flex max-w-xl gap-2">
      {Object.entries(hidden).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <input name="q" type="search" defaultValue={q} placeholder={placeholder} aria-label="Хайх" className="input" />
      <button className="btn-outline">Хайх</button>
    </form>
  );
}

export function Pager({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Хуудаслалт" className="mt-5 flex items-center justify-center gap-3">
      {page > 1 && <Link href={href(page - 1)} className="chip">Өмнөх</Link>}
      <span className="tabular-nums">{page} / {pages}</span>
      {page < pages && <Link href={href(page + 1)} className="chip">Дараах</Link>}
    </nav>
  );
}
