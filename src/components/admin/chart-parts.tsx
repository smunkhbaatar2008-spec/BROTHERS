export const short = (v: number) => (v >= 1e6 ? `${+(v / 1e6).toFixed(1)} сая` : v >= 1000 ? `${+(v / 1000).toFixed(1)} мян` : String(v));
export const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** График бүрийн тоог хүснэгтээр харах боломж */
export function ChartTable({ head, rows, dark }: { head: string[]; rows: (string | number)[][]; dark?: boolean }) {
  return (
    <details className="relative mt-4">
      <summary className={`inline-block min-h-6 text-sm underline underline-offset-4 ${dark ? "text-white/85 hover:text-white" : "text-mute hover:text-blue"}`}>Хүснэгтээр харах</summary>
      <div className="mt-2 max-h-72 overflow-auto rounded-lg bg-white text-ink" tabIndex={0}>
        <table className="table">
          <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, j) => <td key={head[j]} className="tabular-nums">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}
