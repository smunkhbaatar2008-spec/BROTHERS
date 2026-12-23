"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { saveProduct } from "@/actions/admin";
import { Field, FormMessage, Note, Select, TextArea } from "@/components/ui/form";
import { CloseIcon, TrashIcon } from "@/components/ui/icons";
import { toast } from "@/components/ui/toaster";
import type { ActionState, ProductInput } from "@/lib/validation";
import { uploadImage } from "./controls";

type VariantRow = { key: string; id?: string; size: string; colorName: string; colorHex: string };
type ImageRow = { url: string; colorName: string };
export type ProductFormData = { id: string | null; name: string; slug: string; description: string; material: string; categoryId: string; price: number | null; salePrice: number | null; isActive: boolean; images: ImageRow[]; variants: Omit<VariantRow, "key">[] };

let counter = 0;
const newKey = () => `n${counter++}`;

export function ProductForm({ product, categories }: { product: ProductFormData; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(0);
  const [images, setImages] = useState<ImageRow[]>(product.images);
  const [variants, setVariants] = useState<VariantRow[]>(() => product.variants.map((v, i) => ({ ...v, key: v.id ?? `s${i}` })));
  const fileInput = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const errors = state?.errors ?? {};
  const colors = [...new Set(variants.map((v) => v.colorName.trim()).filter(Boolean))];

  const patch = (key: string, change: Partial<VariantRow>) => setVariants((rows) => rows.map((r) => (r.key === key ? { ...r, ...change } : r)));
  // Нэг өнгөний кодыг солиход тухайн өнгөний бүх размерт хэрэгжинэ
  const setHex = (name: string, key: string, colorHex: string) => setVariants((rows) => rows.map((r) => (r.key === key || (name && r.colorName === name) ? { ...r, colorHex } : r)));
  const move = (from: number, to: number) => setImages((list) => { const next = [...list]; next.splice(to, 0, ...next.splice(from, 1)); return next; });

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const list = [...files];
    setUploading(list.length);
    for (const file of list) {
      try {
        const url = await uploadImage(file);
        setImages((i) => [...i, { url, colorName: "" }]);
      } catch (e) {
        toast(`${file.name}: ${(e as Error).message}`, { tone: "error" });
      }
      setUploading((n) => n - 1);
    }
    if (fileInput.current) fileInput.current.value = "";
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    const number = (s: string) => (s.trim() === "" ? NaN : Number(s));
    const input: ProductInput = {
      name: text("name"), slug: text("slug"), description: text("description"), material: text("material"), categoryId: text("categoryId"),
      price: number(text("price")), salePrice: text("salePrice").trim() ? number(text("salePrice")) : null, isActive: f.get("isActive") === "on",
      images: images.map((i) => ({ url: i.url, colorName: colors.includes(i.colorName) ? i.colorName : null })),
      variants: variants.map(({ id, size, colorName, colorHex }) => ({ id, size, colorName, colorHex })),
    };
    start(async () => {
      const r = await saveProduct(product.id, input).catch((): ActionState => ({ ok: false, message: "Сервертэй холбогдож чадсангүй." }));
      setState(r);
      if (r?.ok) {
        toast(r.message!);
        router.push("/admin/products");
      } else top.current?.scrollIntoView({ block: "center" });
    });
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr] xl:items-start">
      <div ref={top} className="empty:hidden xl:col-span-2"><FormMessage state={state?.ok ? null : state} /></div>
      <div className="space-y-5">
        <section className="panel space-y-4">
          <Field label="Нэр" name="name" defaultValue={product.name} required error={errors.name} />
          <TextArea label="Тайлбар" name="description" rows={5} defaultValue={product.description} required error={errors.description} />
          <Field label="Материал" name="material" defaultValue={product.material} error={errors.material} />
        </section>

        <section className="panel" aria-labelledby="imgs">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="imgs" className="text-lg font-bold">Зураг</h2><button type="button" onClick={() => fileInput.current?.click()} disabled={uploading > 0} className="btn-outline btn-sm">{uploading ? `Оруулж байна (${uploading})…` : "Зураг оруулах"}</button></div>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => onFiles(e.target.files)} className="sr-only" tabIndex={-1} aria-label="Зургийн файл сонгох" />
          <p className="mt-1 text-sm text-mute">JPG, PNG, WebP, 4 MB хүртэл. Өнгө бүрийн эхний зураг үндсэн, хоёр дахь нь hover үед гарна.</p>
          <Note error={Object.entries(errors).find(([k]) => k.startsWith("images"))?.[1]} />
          {images.length > 0 && (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((img, i) => (
                <li key={`${img.url}-${i}`} className="space-y-2">
                  <div className="relative aspect-[4/5] overflow-hidden rounded bg-mist">
                    <Image src={img.url} alt={`${i + 1}-р зураг`} fill sizes="200px" className="object-cover" />
                    <button type="button" onClick={() => setImages((l) => l.filter((_, x) => x !== i))} aria-label={`${i + 1}-р зургийг хасах`} className="icon-btn absolute right-1 top-1 bg-white hover:bg-danger hover:text-white"><CloseIcon className="size-4" /></button>
                  </div>
                  <select aria-label={`${i + 1}-р зургийн өнгө`} value={colors.includes(img.colorName) ? img.colorName : ""} onChange={(e) => setImages((l) => l.map((x, n) => (n === i ? { ...x, colorName: e.target.value } : x)))} className="input !min-h-11 !px-2 text-sm"><option value="">Бүх өнгө</option>{colors.map((c) => <option key={c}>{c}</option>)}</select>
                  <div className="grid grid-cols-2 gap-1"><button type="button" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`${i + 1}-р зургийг урагшлуулах`} className="min-h-10 rounded border border-line hover:bg-mist disabled:text-fog">←</button><button type="button" disabled={i === images.length - 1} onClick={() => move(i, i + 1)} aria-label={`${i + 1}-р зургийг хойшлуулах`} className="min-h-10 rounded border border-line hover:bg-mist disabled:text-fog">→</button></div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel" aria-labelledby="vars">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="vars" className="text-lg font-bold">Размер, өнгө</h2><button type="button" onClick={() => setVariants((v) => [...v, { key: newKey(), size: "", colorName: v.at(-1)?.colorName ?? "", colorHex: v.at(-1)?.colorHex ?? "#17181b" }])} className="btn-outline btn-sm">Хувилбар нэмэх</button></div>
          <Note error={errors.variants} />
          <ul className="mt-4 space-y-3">
            {variants.map((v, i) => {
              const err = ["size", "colorName", "colorHex"].map((k) => errors[`variants.${i}.${k}`]).find(Boolean);
              return (
                <li key={v.key}>
                  <div className="grid grid-cols-[3rem_1fr_1fr_2.75rem] items-center gap-2">
                    <input type="color" value={v.colorHex} onChange={(e) => setHex(v.colorName, v.key, e.target.value)} aria-label={`${i + 1}-р хувилбарын өнгөний код`} className="h-12 w-12 cursor-pointer rounded border border-[#8d919c] bg-white p-1" />
                    <input value={v.colorName} onChange={(e) => patch(v.key, { colorName: e.target.value })} placeholder="Өнгө" aria-label={`${i + 1}-р хувилбарын өнгө`} maxLength={40} className="input" />
                    <input value={v.size} onChange={(e) => patch(v.key, { size: e.target.value })} placeholder="Размер" aria-label={`${i + 1}-р хувилбарын размер`} maxLength={30} className="input" />
                    <button type="button" onClick={() => setVariants((l) => l.filter((x) => x.key !== v.key))} aria-label={`${i + 1}-р хувилбарыг хасах`} className="icon-btn text-mute hover:bg-[#fde9e8] hover:text-danger"><TrashIcon /></button>
                  </div>
                  <Note error={err} />
                </li>
              );
            })}
          </ul>
          {variants.length === 0 && <p className="mt-3 text-mute">Хувилбар алга. «Хувилбар нэмэх» дарж размер, өнгө оруулна уу.</p>}
        </section>
      </div>

      <section className="panel space-y-4 xl:sticky xl:top-6">
        <Select label="Ангилал" name="categoryId" defaultValue={product.categoryId} required error={errors.categoryId}><option value="" disabled>Сонгоно уу</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Field label="Үнэ, ₮" name="price" type="number" min={0} defaultValue={product.price ?? ""} required error={errors.price} />
        <Field label="Хямдарсан үнэ, ₮" name="salePrice" type="number" min={0} defaultValue={product.salePrice ?? ""} hint="Хямдралгүй бол хоосон үлдээнэ" error={errors.salePrice} />
        <Field label="Вэб хаяг (slug)" name="slug" defaultValue={product.slug} hint="Хоосон бол нэрнээс автоматаар үүснэ" error={errors.slug} />
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="isActive" defaultChecked={product.isActive} className="size-5 accent-blue" />Дэлгүүрт харуулах</label>
        <button disabled={pending || uploading > 0} className="btn-primary w-full">{pending ? "Хадгалж байна…" : "Хадгалах"}</button>
      </section>
    </form>
  );
}
