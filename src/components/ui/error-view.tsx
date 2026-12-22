"use client";

import Link from "next/link";
import { useEffect } from "react";

export function ErrorView({ error, reset, home }: { error: Error & { digest?: string }; reset: () => void; home: string }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div role="alert" className="wrap py-20">
      <h1 className="h-section">Алдаа гарлаа</h1>
      <p className="mt-3 max-w-md text-lg text-mute">Хуудсыг ачаалж чадсангүй. Дахин оролдоод болохгүй бол бидэнтэй холбогдоно уу.</p>
      {error.digest && <p className="mt-2 text-sm text-mute">Алдааны код: {error.digest}</p>}
      <div className="mt-7 flex flex-wrap gap-3"><button type="button" onClick={reset} className="btn-primary">Дахин оролдох</button><Link href={home} className="btn-outline">Буцах</Link></div>
    </div>
  );
}
