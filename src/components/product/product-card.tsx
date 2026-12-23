"use client";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { flyToCart } from "@/components/cart/fly-layer";
import { useCart } from "@/components/cart/store";
import { Price, SampleTag, Stars } from "@/components/ui/bits";
import { BagIcon, CloseIcon } from "@/components/ui/icons";
import { toast } from "@/components/ui/toaster";
import { MAX_QTY } from "@/config/shop";
import { discountPercent } from "@/lib/format";
import type { ProductCardData } from "@/server/catalog";
import { WishButton } from "./wish-button";

const SPRING = { stiffness: 220, damping: 22 };

export function ProductCard({ product: p, wished, priority, dark }: { product: ProductCardData; wished: boolean; priority?: boolean; dark?: boolean }) {
  const [colorIndex, setColorIndex] = useState(0);
  const [picking, setPicking] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const add = useCart((s) => s.add);
  const reduced = useReducedMotion();

  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.75), rgba(255,255,255,0) 55%)`;

  const color = p.colors[colorIndex];
  const off = discountPercent(p.price, p.salePrice);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    rotateY.set((x - 0.5) * 12);
    rotateX.set((0.5 - y) * 10);
    gx.set(x * 100);
    gy.set(y * 100);
  }
  function onLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }
  function addSize(variantId: string, size: string) {
    setPicking(false);
    if (!add(variantId, 1)) return toast(`Нэг удаад ${MAX_QTY} ширхэг хүртэл захиална.`, { tone: "error" });
    flyToCart(frame.current, color.images[0]);
    toast(color.sizes.length > 1 ? `${p.name} (${size}) сагсанд орлоо.` : `${p.name} сагсанд орлоо.`, { action: { label: "Сагс харах", href: "/cart" } });
  }
  function onAdd() {
    if (color.sizes.length === 1) addSize(color.sizes[0].variantId, color.sizes[0].size);
    else setPicking(true);
  }

  return (
    <article className="group relative [perspective:900px]" aria-label={p.name}>
      <motion.div ref={frame} onPointerMove={onMove} onPointerLeave={onLeave} style={{ rotateX, rotateY }} className="relative aspect-[4/5] overflow-hidden rounded-md bg-mist transition-shadow duration-300 [transform-style:preserve-3d] can-hover:group-hover:shadow-[0_24px_48px_-18px_rgba(12,13,16,0.45)]">
        <Link href={`/products/${p.slug}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          {color.images.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              priority={priority && i === 0}
              sizes="(min-width: 1280px) 320px, (min-width: 768px) 33vw, 50vw"
              className={`object-cover transition-opacity duration-500 ${i === 1 ? "opacity-0 can-hover:group-hover:opacity-100 can-hover:group-focus-within:opacity-100" : ""}`}
            />
          ))}
        </Link>
        <motion.div aria-hidden="true" style={{ backgroundImage: glare }} className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 can-hover:group-hover:opacity-100" />

        {off > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-blue px-2.5 py-1 text-sm font-bold text-white">−{off}%</span>
        )}
        <WishButton productId={p.id} name={p.name} initial={wished} className="absolute right-2 top-2" />

        <div className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3">
          <AnimatePresence mode="wait" initial={false}>
            {picking ? (
              <motion.div key="sizes" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.2 }} role="group" aria-label={`${p.name}: размер сонгох`} onKeyDown={(e) => e.key === "Escape" && setPicking(false)} className="rounded-xl bg-paper p-2.5 text-ink shadow-lg">
                <div className="flex items-center justify-between pl-1">
                  <p className="text-sm font-semibold">Размер</p>
                  <button type="button" onClick={() => setPicking(false)} aria-label="Хаах" className="icon-btn -mr-1 -mt-1 !size-9 hover:bg-mist"><CloseIcon className="size-4" /></button>
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(2.75rem,1fr))] gap-1.5">
                  {color.sizes.map((s, i) => (
                    <button key={s.variantId} type="button" autoFocus={i === 0} onClick={() => addSize(s.variantId, s.size)} aria-label={`${s.size} размер сагслах`} className="min-h-11 whitespace-nowrap rounded-lg border border-field px-1 text-sm font-semibold transition-colors hover:border-blue hover:bg-blue hover:text-white">
                      {s.size}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.button
                key="add"
                type="button"
                onClick={onAdd}
                initial={false}
                whileTap={{ scale: 0.96 }}
                aria-label={`${p.name}: сагслах`}
                className="btn ml-auto flex h-11 min-w-11 !min-h-11 w-fit bg-ink !px-3 sm:w-full text-paper hover:text-white transition-[opacity,translate,background-color] duration-300 hover:bg-blue can-hover:translate-y-3 can-hover:opacity-0 can-hover:group-focus-within:translate-y-0 can-hover:group-focus-within:opacity-100 can-hover:group-hover:translate-y-0 can-hover:group-hover:opacity-100"
              >
                <BagIcon /><span className="max-sm:sr-only">Сагслах</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <div className={`pt-3 ${dark ? "text-white" : ""}`}>
        <h3 className="font-semibold leading-snug">
          <Link href={`/products/${p.slug}`} className={`underline-offset-4 hover:underline ${dark ? "" : "hover:text-blue"}`}>{p.name}</Link>
        </h3>
        <div className={dark ? "[&_s]:text-white/80 [&_span]:text-white" : ""}><Price price={p.price} salePrice={p.salePrice} /></div>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
          <div className="-ml-2 flex" role="group" aria-label="Өнгө">
            {p.colors.map((c, i) => (
              <button key={c.name} type="button" onClick={() => { setColorIndex(i); setPicking(false); }} aria-label={c.name} aria-pressed={i === colorIndex} title={c.name} className="grid size-9 place-items-center rounded-full">
                <span className={`size-5 rounded-full border transition-transform hover:scale-110 ${dark ? "border-white/70" : "border-black/30 dark:border-white/45"} ${i === colorIndex ? `outline-2 outline-offset-2 ${dark ? "outline-white" : "outline-ink"}` : ""}`} style={{ backgroundColor: c.hex }} />
              </button>
            ))}
          </div>
          {p.rating !== null && !dark && (
            <span className="flex items-center gap-1.5 text-sm text-mute">
              <Stars value={p.rating} className="size-3.5" />
              {p.ratingIsSample ? <SampleTag /> : `(${p.reviewCount})`}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
