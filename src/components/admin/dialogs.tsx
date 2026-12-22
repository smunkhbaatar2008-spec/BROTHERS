"use client";

import Image from "next/image";
import { useState } from "react";
import { saveCategory, saveCoupon } from "@/actions/admin";
import { Field, Note, Select } from "@/components/ui/form";
import { FormDialog, uploadImage } from "./controls";

type Category = { id: string; name: string; slug: string; description: string; image: string | null; sortOrder: number };

function ImageField({ initial, error }: { initial: string; error?: string }) {
  const [url, setUrl] = useState(initial);
  const [status, setStatus] = useState("");
  return (
    <div>
      <span className="label">Зураг</span>
      <input type="hidden" name="image" value={url} />
      <div className="flex items-center gap-4">
        <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded bg-mist">{url && <Image src={url} alt="" fill sizes="64px" className="object-cover" />}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Ангиллын зураг сонгох"
          className="min-w-0 flex-1 text-sm file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-full file:border file:border-solid file:border-ink file:bg-white file:px-4 file:font-semibold hover:file:bg-ink hover:file:text-white"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setStatus("Оруулж байна…");
            try {
              setUrl(await uploadImage(file));
              setStatus("");
            } catch (err) {
              setStatus((err as Error).message);
            }
          }}
        />
      </div>
      <p role="status" className="mt-1 text-sm text-mute">{status}</p>
      <Note error={error} />
    </div>
  );
}

export function CategoryDialog({ category }: { category?: Category }) {
  return (
    <FormDialog title={category ? "Ангилал засах" : "Ангилал нэмэх"} trigger={category ? "Засах" : "Ангилал нэмэх"} className={category ? "btn-outline btn-sm" : "btn-primary"} action={(f) => saveCategory(category?.id ?? null, f)}>
      {(e) => (
        <>
          <Field label="Нэр" name="name" defaultValue={category?.name} required error={e.name} />
          <Field label="Тайлбар" name="description" defaultValue={category?.description} error={e.description} />
          <Field label="Вэб хаяг (slug)" name="slug" defaultValue={category?.slug} hint="Хоосон бол нэрнээс автоматаар үүснэ" error={e.slug} />
          <Field label="Эрэмбэ" name="sortOrder" type="number" min={0} defaultValue={category?.sortOrder ?? 0} hint="Бага тоо нь түрүүлж харагдана" error={e.sortOrder} />
          <ImageField initial={category?.image ?? ""} error={e.image} />
        </>
      )}
    </FormDialog>
  );
}

type Coupon = { id: string; code: string; type: string; value: number; minSubtotal: number; maxUses: number | null; expiresAt: string; isActive: boolean };

export function CouponDialog({ coupon }: { coupon?: Coupon }) {
  return (
    <FormDialog title={coupon ? "Купон засах" : "Купон нэмэх"} trigger={coupon ? "Засах" : "Купон нэмэх"} className={coupon ? "btn-outline btn-sm" : "btn-primary"} action={(f) => saveCoupon(coupon?.id ?? null, f)}>
      {(e) => (
        <>
          <Field label="Код" name="code" defaultValue={coupon?.code} required maxLength={30} hint="Латин үсэг, тоо" error={e.code} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Төрөл" name="type" defaultValue={coupon?.type ?? "PERCENT"} error={e.type}><option value="PERCENT">Хувь, %</option><option value="FIXED">Тогтмол дүн, ₮</option></Select>
            <Field label="Хэмжээ" name="value" type="number" min={1} defaultValue={coupon?.value} required error={e.value} />
          </div>
          <Field label="Хамгийн бага худалдан авалт, ₮" name="minSubtotal" type="number" min={0} defaultValue={coupon?.minSubtotal ?? 0} error={e.minSubtotal} />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Ашиглах дээд тоо" name="maxUses" type="number" min={1} defaultValue={coupon?.maxUses ?? ""} hint="Хоосон бол хязгааргүй" error={e.maxUses} />
            <Field label="Дуусах өдөр" name="expiresAt" type="date" defaultValue={coupon?.expiresAt} hint="Хоосон бол хугацаагүй" error={e.expiresAt} />
          </div>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="isActive" defaultChecked={coupon?.isActive ?? true} className="size-5 accent-blue" />Идэвхтэй</label>
        </>
      )}
    </FormDialog>
  );
}
