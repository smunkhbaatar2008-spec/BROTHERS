"use client";

import { useActionState } from "react";
import { sendMessage } from "@/actions/contact";
import { Field, FormMessage, SubmitButton, TextArea } from "@/components/ui/form";
import type { ActionState } from "@/lib/validation";

export function ContactForm() {
  // Алдаа гарвал бичсэн текстийг алдахгүй буцааж харуулна
  const [state, action] = useActionState(async (prev: { result: ActionState; values: Record<string, string> }, form: FormData) => {
    const values = Object.fromEntries([...form].map(([k, v]) => [k, String(v)]));
    return { result: await sendMessage(prev.result, form), values };
  }, { result: null, values: {} });
  const { result, values } = state;
  if (result?.ok) return <FormMessage state={result} />;
  return (
    <form action={action} noValidate className="panel space-y-4">
      <h2 className="text-xl font-bold">Зурвас илгээх</h2>
      <FormMessage state={result} />
      <Field label="Нэр" name="name" autoComplete="name" required defaultValue={values.name} error={result?.errors?.name} />
      <Field label="Утас эсвэл имэйл" name="contact" required defaultValue={values.contact} error={result?.errors?.contact} />
      <TextArea label="Зурвас" name="message" required maxLength={2000} defaultValue={values.message} error={result?.errors?.message} />
      <SubmitButton>Илгээх</SubmitButton>
    </form>
  );
}
