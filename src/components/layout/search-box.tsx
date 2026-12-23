"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { SearchIcon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import type { Suggestions } from "@/server/catalog";

/** Бичиж байх үед бараа санал болгодог хайлт. Галиг, үсгийн алдааг сервер тал таана. */
export function SearchBox({ onDone, autoFocus, large }: { onDone?: () => void; autoFocus?: boolean; large?: boolean }) {
  const router = useRouter();
  const id = useId();
  const root = useRef<HTMLFormElement>(null);
  const [q, setQ] = useState("");
  const [result, setResult] = useState<{ q: string; data: Suggestions } | null>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const term = q.trim();

  useEffect(() => {
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (res.ok) setResult({ q: term, data: await res.json() });
      } catch {
        // Санал ирээгүй ч Enter дарж хайх боломжтой хэвээр
      }
    }, 160);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [term]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setIndex(-1);
    router.push(href);
    onDone?.();
  };
  const all = term ? `/products?q=${encodeURIComponent(term)}` : "/products";
  const data = term.length >= 2 ? result?.data : undefined;
  const fresh = result?.q === term;
  const shown = open && Boolean(data);
  const options = data ? [...data.products.map((p) => `/products/${p.slug}`), ...(data.total ? [all] : [])] : [];
  const optionClass = (i: number) => `flex cursor-pointer items-center gap-3 rounded-lg p-2 ${i === index ? "bg-blue-tint" : "hover:bg-mist"}`;

  return (
    <form ref={root} role="search" action="/products" onSubmit={(e) => { e.preventDefault(); go(fresh && index >= 0 && options[index] ? options[index] : all); }} className="relative flex w-full gap-2">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Бараа хайх</span>
        <SearchIcon className={`pointer-events-none absolute left-4 size-5 text-mute ${large ? "top-[1.125rem]" : "top-3.5"}`} />
        <input
          name="q"
          type="search"
          role="combobox"
          aria-expanded={shown}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={shown && index >= 0 ? `${id}-${index}` : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          maxLength={80}
          value={q}
          placeholder={"hudi, пүүз, цүнх…"}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setIndex(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && shown) { e.stopPropagation(); e.preventDefault(); setOpen(false); }
            if (!shown || !options.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
            e.preventDefault();
            setIndex((i) => (e.key === "ArrowDown" ? (i + 1) % options.length : (i <= 0 ? options.length : i) - 1));
          }}
          className={`input !rounded-full !pl-11 ${large ? "min-h-14 !border-white" : ""}`}
        />
      </label>
      <button className={`btn-primary shrink-0 ${large ? "min-h-14" : ""}`}>Хайх</button>

      {shown && data && (
        <div className={`absolute inset-x-0 top-full z-30 mt-2 rounded-xl border border-line bg-paper p-2 text-left text-ink shadow-2xl ${large ? "lg:bottom-full lg:top-auto lg:mb-2 lg:mt-0" : ""}`}>
          <p role="status" className="px-2 py-1.5 text-sm text-mute">
            {!data.total ? "Тохирох бараа олдсонгүй. Өөр үгээр бичээд үзээрэй." : data.understood ? <>«<b className="text-ink">{data.understood}</b>» гэж ойлголоо</> : `${data.total} бараа олдлоо`}
          </p>
          <ul id={`${id}-list`} role="listbox" aria-label="Хайлтын санал">
            {data.products.map((p, i) => (
              <li key={p.slug} id={`${id}-${i}`} role="option" aria-selected={i === index} onClick={() => go(options[i])} className={optionClass(i)}>
                <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded bg-mist">{p.image && <Image src={p.image} alt="" fill sizes="44px" className="object-cover" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="text-sm text-mute">{p.category}</span>
                </span>
                <span className={`shrink-0 font-semibold tabular-nums ${p.salePrice ? "text-blue" : ""}`}>{formatPrice(p.salePrice ?? p.price)}</span>
              </li>
            ))}
            {data.total > 0 && (
              <li id={`${id}-${data.products.length}`} role="option" aria-selected={index === data.products.length} onClick={() => go(all)} className={`${optionClass(data.products.length)} min-h-11 justify-center font-semibold text-blue`}>
                Бүх {data.total} барааг үзэх
              </li>
            )}
          </ul>
        </div>
      )}
    </form>
  );
}
