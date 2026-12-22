"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { register } from "@/actions/account";
import { Field, FormMessage } from "@/components/ui/form";
import { loginSchema, invalid, type ActionState } from "@/lib/validation";

async function login(email: string, password: string, next: string): Promise<ActionState> {
  const r = await signIn("credentials", { email, password, redirect: false });
  if (r?.ok && !r.error) {
    // Серверийн бүх хэсгийг шинэ session-оор дахин зуруулна
    window.location.assign(next);
    return { ok: true };
  }
  return { ok: false, message: r?.error === "RATE_LIMIT" ? "Хэт олон удаа оролдлоо. 15 минутын дараа дахин оролдоно уу." : "Имэйл эсвэл нууц үг буруу байна." };
}

export function LoginForm({ next }: { next: string }) {
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = loginSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setState(invalid(parsed.error));
    start(async () => setState(await login(parsed.data.email, parsed.data.password, next).catch(() => ({ ok: false, message: "Сервертэй холбогдож чадсангүй." }))));
  }
  return (
    <form onSubmit={submit} noValidate method="post" className="space-y-4">
      <FormMessage state={state} />
      <Field label="Имэйл" name="email" type="email" autoComplete="email" required error={state?.errors?.email} />
      <Field label="Нууц үг" name="password" type="password" autoComplete="current-password" required error={state?.errors?.password} />
      <button disabled={pending || state?.ok} className="btn-primary w-full">{pending || state?.ok ? "Нэвтэрч байна…" : "Нэвтрэх"}</button>
      <p className="pt-2 text-center text-mute">Бүртгэлгүй юу? <Link href={`/register?next=${encodeURIComponent(next)}`} className="link font-semibold text-ink">Бүртгүүлэх</Link></p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => {
      try {
        const r = await register(null, form);
        setState(r?.ok ? await login(String(form.get("email")), String(form.get("password")), next) : r);
      } catch {
        setState({ ok: false, message: "Сервертэй холбогдож чадсангүй." });
      }
    });
  }
  const e = state?.errors;
  return (
    <form onSubmit={submit} noValidate method="post" className="space-y-4">
      <FormMessage state={state} />
      <Field label="Нэр" name="name" autoComplete="name" required error={e?.name} />
      <Field label="Имэйл" name="email" type="email" autoComplete="email" required error={e?.email} />
      <Field label="Нууц үг" name="password" type="password" autoComplete="new-password" required hint="Дор хаяж 8 тэмдэгт" error={e?.password} />
      <Field label="Нууц үг давтах" name="confirm" type="password" autoComplete="new-password" required error={e?.confirm} />
      <button disabled={pending || state?.ok} className="btn-primary w-full">{pending || state?.ok ? "Бүртгэж байна…" : "Бүртгүүлэх"}</button>
      <p className="pt-2 text-center text-mute">Бүртгэлтэй юу? <Link href={`/login?next=${encodeURIComponent(next)}`} className="link font-semibold text-ink">Нэвтрэх</Link></p>
    </form>
  );
}
