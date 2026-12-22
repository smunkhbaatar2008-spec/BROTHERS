/** Сүлжилдсэн хоёр холбоос: нэг нь цайвар/бараан, нөгөө нь тод хөх */
export function LinksMark({ className = "h-6 w-auto", blue = "#4a62ff" }: { className?: string; blue?: string }) {
  return (
    <svg viewBox="-27 -20 54 40" className={className} fill="none" strokeWidth="5.5" aria-hidden="true">
      <g transform="rotate(-24)">
        <rect x="-23" y="-9.5" width="29" height="19" rx="9.5" stroke="currentColor" />
        <rect x="-6" y="-9.5" width="29" height="19" rx="9.5" stroke={blue} />
        <path d="M-5-9.5h1.5A9.5 9.5 0 0 1 6 0" stroke="currentColor" />
      </g>
    </svg>
  );
}
