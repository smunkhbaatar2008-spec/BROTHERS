"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { create } from "zustand";
import { CheckIcon, WarnIcon } from "./icons";

type Toast = { id: number; text: string; tone: "ok" | "error"; action?: { label: string; href: string } };
let nextId = 1;

const useToasts = create<{ items: Toast[] }>(() => ({ items: [] }));
const remove = (id: number) => useToasts.setState((s) => ({ items: s.items.filter((t) => t.id !== id) }));

export function toast(text: string, opts: { tone?: Toast["tone"]; action?: Toast["action"] } = {}) {
  const id = nextId++;
  useToasts.setState((s) => ({ items: [...s.items.slice(-2), { id, text, tone: opts.tone ?? "ok", action: opts.action }] }));
  setTimeout(() => remove(id), 4500);
}

export function Toaster() {
  const items = useToasts((s) => s.items);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="on-dark pointer-events-auto flex min-h-12 max-w-md items-center gap-3 rounded-full bg-night py-2 pl-4 pr-5 text-white shadow-xl"
          >
            <span className={t.tone === "ok" ? "text-[#8fa0ff]" : "text-[#ff9c99]"}>{t.tone === "ok" ? <CheckIcon /> : <WarnIcon />}</span>
            <span>{t.text}</span>
            {t.action && (
              <Link href={t.action.href} onClick={() => remove(t.id)} className="whitespace-nowrap font-semibold underline underline-offset-4 hover:no-underline">
                {t.action.label}
              </Link>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
