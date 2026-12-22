"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/actions/account";
import { Field, FormMessage, SubmitButton } from "@/components/ui/form";

export function ProfileForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const [state, action] = useActionState(updateProfile, null);
  return (
    <form action={action} noValidate className="panel space-y-4">
      <h2 className="text-xl font-bold">Хувийн мэдээлэл</h2>
      <FormMessage state={state} />
      <Field key={`n${name}`} label="Нэр" name="name" defaultValue={name} autoComplete="name" required error={state?.errors?.name} />
      <Field key={`p${phone}`} label="Утас" name="phone" type="tel" defaultValue={phone} autoComplete="tel" hint="Захиалга өгөхөд автоматаар бөглөгдөнө" error={state?.errors?.phone} />
      <p><span className="label">Имэйл</span>{email}</p>
      <SubmitButton>Хадгалах</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, null);
  return (
    <form action={action} noValidate className="panel space-y-4">
      <h2 className="text-xl font-bold">Нууц үг солих</h2>
      <FormMessage state={state} />
      <Field label="Одоогийн нууц үг" name="current" type="password" autoComplete="current-password" required error={state?.errors?.current} />
      <Field label="Шинэ нууц үг" name="password" type="password" autoComplete="new-password" required hint="Дор хаяж 8 тэмдэгт" error={state?.errors?.password} />
      <Field label="Шинэ нууц үг давтах" name="confirm" type="password" autoComplete="new-password" required error={state?.errors?.confirm} />
      <SubmitButton className="btn-outline">Нууц үг солих</SubmitButton>
    </form>
  );
}
