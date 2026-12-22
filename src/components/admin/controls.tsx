"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { toast } from "@/components/ui/toaster";
import type { ActionState } from "@/lib/validation";

type Run = () => Promise<ActionState>;

function useRun() {
  const [pending, start] = useTransition();
  const run = (action: Run, done?: () => void) =>
    start(async () => {
      try {
        const r = await action();
        if (r?.message) toast(r.message, { tone: r.ok ? "ok" : "error" });
        if (r?.ok) done?.();
      } catch {
        toast("Үйлдэл амжилтгүй. Дахин оролдоно уу.", { tone: "error" });
      }
    });
  return { pending, run };
}

export function ActionButton({ action, children, className = "btn-outline btn-sm" }: { action: Run; children: React.ReactNode; className?: string }) {
  const { pending, run } = useRun();
  return <button type="button" disabled={pending} onClick={() => run(action)} className={className}>{children}</button>;
}

/** Устгах, цуцлах зэрэг буцаах боломжгүй үйлдлийг баталгаажуулна */
export function ConfirmButton({ action, title, text, confirm, children, className = "btn-danger btn-sm", redirectTo, label }: { action: Run; title: string; text: string; confirm: string; children: React.ReactNode; className?: string; redirectTo?: string; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const { pending, run } = useRun();
  return (
    <>
      <button type="button" aria-label={label} onClick={() => dialog.current?.showModal()} className={className}>{children}</button>
      <dialog ref={dialog} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()} className="w-[min(92vw,28rem)] whitespace-normal rounded-xl p-0 text-left text-base text-ink backdrop:bg-ink/60">
        <div className="p-6">
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="mt-2 text-mute">{text}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => dialog.current?.close()} className="btn-outline btn-sm">Болих</button>
            <button type="button" disabled={pending} onClick={() => run(action, () => { dialog.current?.close(); if (redirectTo) router.push(redirectTo); })} className="btn btn-sm bg-danger text-white hover:bg-[#9c1715]">{confirm}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Нэмэх, засах маягтыг цонхонд нээнэ */
export function FormDialog({ title, trigger, className = "btn-primary btn-sm", action, children }: { title: string; trigger: string; className?: string; action: (form: FormData) => Promise<ActionState>; children: (errors: Record<string, string>) => React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [version, setVersion] = useState(0);
  const { pending, run } = useRun();
  return (
    <>
      <button type="button" onClick={() => { setErrors({}); setVersion((v) => v + 1); dialog.current?.showModal(); }} className={className}>{trigger}</button>
      <dialog ref={dialog} aria-label={title} className="max-h-[92dvh] w-[min(94vw,34rem)] whitespace-normal rounded-xl p-0 text-left text-base text-ink backdrop:bg-ink/60">
        <form
          key={version}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            run(async () => { const r = await action(form); setErrors(r?.errors ?? {}); return r; }, () => dialog.current?.close());
          }}
          className="space-y-4 p-6"
        >
          <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2><button type="button" onClick={() => dialog.current?.close()} aria-label="Хаах" className="icon-btn -mr-2 hover:bg-mist"><CloseIcon /></button></div>
          {children(errors)}
          <button disabled={pending} className="btn-primary w-full">{pending ? "Хадгалж байна…" : "Хадгалах"}</button>
        </form>
      </dialog>
    </>
  );
}

export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !json.url) throw new Error(json.error ?? "Зураг оруулж чадсангүй.");
  return json.url;
}
