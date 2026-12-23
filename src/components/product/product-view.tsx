"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { flyToCart } from "@/components/cart/fly-layer";
import { useCart } from "@/components/cart/store";
import { Price } from "@/components/ui/bits";
import { BagIcon, CloseIcon, MinusIcon, PlusIcon, ZoomIcon } from "@/components/ui/icons";
import { toast } from "@/components/ui/toaster";
import { MAX_QTY } from "@/config/shop";
import { LeadNotice } from "@/components/ui/lead-notice";
import { WishButton } from "./wish-button";

type Props = {
  product: { id: string; name: string; price: number; salePrice: number | null };
  images: { url: string; alt: string; colorName: string | null }[];
  variants: { id: string; size: string; colorName: string; colorHex: string }[];
  wished: boolean;
  header: React.ReactNode;
  children: React.ReactNode;
};

function Gallery({ images, frame }: { images: Props["images"]; frame: React.RefObject<HTMLDivElement | null> }) {
  const [index, setIndex] = useState(0);
  const [origin, setOrigin] = useState<string | null>(null);
  const [big, setBig] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const main = images[Math.min(index, images.length - 1)];
  if (!main) return <div className="aspect-[4/5] rounded-md bg-mist" />;

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse">
      <div ref={frame} className="relative w-full lg:w-auto lg:flex-1 lg:self-start">
        <button
          type="button"
          aria-label="Зургийг томруулж харах"
          onClick={() => { setBig(false); dialog.current?.showModal(); }}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          }}
          onPointerLeave={() => setOrigin(null)}
          className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-md bg-mist"
        >
          <motion.span key={main.url} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="absolute inset-0">
            <Image src={main.url} alt={main.alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover transition-transform duration-300 ease-out motion-reduce:transform-none!" style={{ transformOrigin: origin ?? "50% 50%", transform: origin ? "scale(1.9)" : "none" }} />
          </motion.span>
        </button>
        <span className="pointer-events-none absolute bottom-3 right-3 grid size-11 place-items-center rounded-full bg-paper shadow-sm"><ZoomIcon /></span>
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2.5 lg:w-20 lg:flex-col">
          {images.map((img, i) => (
            <li key={img.url} className="w-18 lg:w-full">
              <button type="button" onClick={() => setIndex(i)} aria-label={`${i + 1}-р зураг`} aria-pressed={i === index} className={`relative block aspect-[4/5] w-full overflow-hidden rounded bg-mist outline-2 transition-[outline-color,opacity] ${i === index ? "outline-ink" : "opacity-75 outline-transparent hover:opacity-100 hover:outline-[#8d919c]"}`}>
                <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog ref={dialog} aria-label="Томруулсан зураг" onClick={(e) => e.target === e.currentTarget && dialog.current?.close()} className="h-dvh max-h-none w-screen max-w-none bg-paper backdrop:bg-night/80">
        <div className="h-full overflow-auto">
          <button type="button" onClick={() => setBig((z) => !z)} aria-label={big ? "Багасгах" : "Улам томруулах"} className={`relative mx-auto block ${big ? "aspect-[4/5] w-[200vw] max-w-none cursor-zoom-out lg:w-[130vw]" : "h-full w-full cursor-zoom-in"}`}>
            {/* Бүтэн чанараар нь ойроос харуулна */}
            <Image src={main.url} alt={main.alt} fill sizes="200vw" className="object-contain" />
          </button>
        </div>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Хаах" className="icon-btn fixed right-4 top-4 bg-night text-white hover:bg-blue"><CloseIcon /></button>
      </dialog>
    </div>
  );
}

export function ProductView({ product, images, variants, wished, header, children }: Props) {
  const colors = [...new Map(variants.map((v) => [v.colorName, v.colorHex])).entries()];
  const [color, setColor] = useState(colors[0]?.[0] ?? "");
  const sizes = variants.filter((v) => v.colorName === color);
  const [size, setSize] = useState<string | null>(new Set(variants.map((v) => v.size)).size === 1 ? variants[0].size : null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const add = useCart((s) => s.add);

  const selected = sizes.find((v) => v.size === size);
  const colorImages = images.filter((i) => i.colorName === color || i.colorName === null);
  const gallery = colorImages.length ? colorImages : images;

  function onAdd() {
    if (!selected) return setError(true);
    if (!add(selected.id, quantity)) return toast(`Нэг удаад ${MAX_QTY} ширхэг хүртэл захиална.`, { tone: "error" });
    flyToCart(frame.current, gallery[0]?.url);
    toast(`${product.name} сагсанд орлоо.`, { action: { label: "Сагс харах", href: "/cart" } });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <Gallery key={color} images={gallery} frame={frame} />
      <div className="lg:sticky lg:top-28 lg:self-start">
        {header}
        <div className="mt-4"><Price price={product.price} salePrice={product.salePrice} large /></div>

        <fieldset className="mt-7">
          <legend className="mb-2 font-semibold">Өнгө: <span className="font-normal">{color}</span></legend>
          <div className="flex flex-wrap gap-2">
            {colors.map(([name, hex]) => (
              <button key={name} type="button" onClick={() => setColor(name)} aria-pressed={name === color} aria-label={name} title={name} className="group grid size-11 place-items-center rounded-full">
                <span className={`size-9 rounded-full border border-black/30 dark:border-white/45 outline-2 outline-offset-2 transition-[outline-color] ${name === color ? "outline-ink" : "outline-transparent group-hover:outline-[#8d919c]"}`} style={{ backgroundColor: hex }} />
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className="mb-2 font-semibold">Размер</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((v) => (
              <button key={v.id} type="button" onClick={() => { setSize(v.size); setError(false); }} aria-pressed={v.size === size} className={`chip !text-base ${v.size === size ? "chip-on" : ""}`}>{v.size}</button>
            ))}
          </div>
          {error && !selected && <p role="alert" className="mt-2 font-medium text-danger">Размераа сонгоно уу.</p>}
        </fieldset>

        <div className="mt-6 flex flex-wrap gap-3">
          <div className="flex h-12 items-center rounded-full border border-field" role="group" aria-label="Тоо ширхэг">
            <button type="button" onClick={() => setQuantity(quantity - 1)} disabled={quantity <= 1} aria-label="Хасах" className="icon-btn hover:bg-mist disabled:text-fog"><MinusIcon /></button>
            <output className="w-7 text-center font-semibold tabular-nums">{quantity}</output>
            <button type="button" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= MAX_QTY} aria-label="Нэмэх" className="icon-btn hover:bg-mist disabled:text-fog"><PlusIcon /></button>
          </div>
          <button type="button" onClick={onAdd} className="btn-primary min-w-32 flex-1"><BagIcon /> Сагслах</button>
          <WishButton productId={product.id} name={product.name} initial={wished} className="!size-12 border border-field shadow-none" />
        </div>
        <LeadNotice className="mt-5" />
        <p className="mt-4 text-sm text-mute"><Link href="/shipping" className="link">Хүргэлт ба буцаалтын нөхцөл</Link></p>
        {children}
      </div>
    </div>
  );
}
