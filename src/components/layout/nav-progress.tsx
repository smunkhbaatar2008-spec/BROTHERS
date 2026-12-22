"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

/** Дотоод линк дармагц хуудас ачаалж буйг дээд ирмэгт харуулна */
function Bar() {
  const here = `${usePathname()}?${useSearchParams()}`;
  const [from, setFrom] = useState<string | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.origin !== location.origin) return;
      if (a.pathname === location.pathname && a.search === location.search) return;
      setFrom(`${location.pathname}?${new URLSearchParams(location.search)}`);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (from !== here) return null;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-1">
      <div className="nav-progress h-full bg-blue" />
      <span className="sr-only">Хуудас ачаалж байна</span>
    </div>
  );
}

export const NavProgress = () => (
  <Suspense fallback={null}>
    <Bar />
  </Suspense>
);
