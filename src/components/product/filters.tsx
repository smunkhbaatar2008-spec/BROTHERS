"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CheckIcon, ChevronIcon, FilterIcon } from "@/components/ui/icons";
import { SORTS } from "@/lib/constants";
import type { FilterOptions, ProductQuery } from "@/server/catalog";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line py-5">
      <legend className="float-left mb-3 w-full font-semibold">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

const checkChip = "chip cursor-pointer has-checked:border-ink has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue";

/** Шүүлтүүр бүр URL-д хадгалагдана: хуваалцах, буцах товч ажиллана */
export function Filters({ query, options }: { query: ProductQuery; options: FilterOptions }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [priceError, setPriceError] = useState("");
  const active = query.category.length + query.size.length + query.color.length + (query.min !== undefined || query.max !== undefined ? 1 : 0) + (query.sale ? 1 : 0);

  function apply() {
    const data = new FormData(form.current!);
    const min = String(data.get("min") ?? "");
    const max = String(data.get("max") ?? "");
    if (min && max && Number(min) > Number(max)) return setPriceError("Доод үнэ дээд үнээс их байна.");
    const p = new URLSearchParams();
    for (const [k, v] of data) if (typeof v === "string" && v.trim() && !(k === "sort" && v === "new")) p.append(k, v.trim());
    router.push(`/products${p.size ? `?${p}` : ""}`, { scroll: false });
  }

  return (
    <form ref={form} action="/products" onSubmit={(e) => { e.preventDefault(); apply(); }} onChange={(e) => { const t = e.target as Element & { type?: string }; if (t.type !== "number") apply(); }} className="mb-8">
      {query.q && <input type="hidden" name="q" value={query.q} />}
      <div className="flex items-end gap-3 lg:mb-5 lg:block">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="filters" className="btn-outline flex-1 !px-4 lg:!hidden">
          <FilterIcon /> Шүүлтүүр{active > 0 && <span className="grid size-6 place-items-center rounded-full bg-blue text-sm text-white">{active}</span>}
        </button>
        <label className="flex-1">
          <span className="label max-lg:sr-only">Эрэмбэлэх</span>
          <span className="relative block">
            <select name="sort" defaultValue={query.sort} className="input appearance-none !rounded-full !pl-4 !pr-10">
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{k === "new" && query.q ? "Хайлтад тохирох нь" : v}</option>)}
            </select>
            <ChevronIcon className="pointer-events-none absolute right-3.5 top-3.5 size-5" />
          </span>
        </label>
      </div>

      <div id="filters" className={`${open ? "block" : "hidden"} mt-4 lg:mt-0 lg:block`}>
        <Group title="Ангилал">
          <ul>
            {options.categories.map((c) => (
              <li key={c.slug}>
                <label className="group flex min-h-10 cursor-pointer items-center gap-3">
                  <input type="checkbox" name="category" value={c.slug} defaultChecked={query.category.includes(c.slug)} className="size-5 accent-blue" />
                  <span className="underline-offset-4 group-hover:underline">{c.name}</span>
                </label>
              </li>
            ))}
          </ul>
        </Group>
        <Group title="Үнэ, ₮">
          <div className="flex items-center gap-2">
            <input type="number" inputMode="numeric" name="min" min={0} step={1000} defaultValue={query.min} placeholder={String(options.minPrice)} aria-label="Доод үнэ" className="input !px-2.5" />
            <span aria-hidden="true">–</span>
            <input type="number" inputMode="numeric" name="max" min={0} step={1000} defaultValue={query.max} placeholder={String(options.maxPrice)} aria-label="Дээд үнэ" className="input !px-2.5" />
          </div>
          {priceError && <p role="alert" className="mt-2 text-sm font-medium text-danger">{priceError}</p>}
          <button className="btn-outline btn-sm mt-3 w-full">Үнээр шүүх</button>
        </Group>
        <Group title="Размер">
          <div className="flex flex-wrap gap-2">
            {options.sizes.map((s) => (
              <label key={s} className={`${checkChip} !px-3`}>
                <input type="checkbox" name="size" value={s} defaultChecked={query.size.includes(s)} className="sr-only" />{s}
              </label>
            ))}
          </div>
        </Group>
        <Group title="Өнгө">
          <div className="flex flex-wrap gap-2">
            {options.colors.map((c) => (
              <label key={c.name} className={`${checkChip} group gap-2 !px-3`}>
                <input type="checkbox" name="color" value={c.name} defaultChecked={query.color.includes(c.name)} className="sr-only" />
                <span className="size-4 rounded-full border border-black/30 ring-1 ring-white" style={{ backgroundColor: c.hex }} />{c.name}
                <CheckIcon className="hidden size-4 group-has-checked:block" />
              </label>
            ))}
          </div>
        </Group>
        <Group title="Бусад">
          <label className="group flex min-h-10 cursor-pointer items-center gap-3">
            <input type="checkbox" name="sale" value="1" defaultChecked={query.sale} className="size-5 accent-blue" />
            <span className="underline-offset-4 group-hover:underline">Зөвхөн хямдралтай</span>
          </label>
        </Group>
        {active > 0 && <Link href={query.q ? `/products?q=${encodeURIComponent(query.q)}` : "/products"} scroll={false} className="btn-outline btn-sm w-full">Шүүлтүүр цэвэрлэх</Link>}
      </div>
    </form>
  );
}
