"use client";

import { useActionState } from "react";
import { lookupOrder } from "@/actions/checkout";
import { Field, FormMessage, SubmitButton } from "@/components/ui/form";
import type { ActionState } from "@/lib/validation";

/** Бүртгэлгүй хэрэглэгч захиалгаа дугаар, утсаараа олно */
export function LookupForm() {
  const [{ result, values }, action] = useActionState(async (_: { result: ActionState; values: Record<string, string> }, form: FormData) => {
    const values = Object.fromEntries([...form].map(([k, v]) => [k, String(v)]));
    return { result: await lookupOrder(form), values };
  }, { result: null, values: {} });
  return (
    <form action={action} noValidate className="panel space-y-4">
      <FormMessage state={result} />
      <Field label="Захиалгын дугаар" name="number" required maxLength={30} autoComplete="off" autoCapitalize="characters" placeholder="BR261220-ABCDE" defaultValue={values.number} error={result?.errors?.number} />
      <Field label="Утас" name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="Захиалахдаа бичсэн дугаар" defaultValue={values.phone} error={result?.errors?.phone} />
      <SubmitButton className="btn-primary w-full" pendingText="Хайж байна…">Захиалга харах</SubmitButton>
    </form>
  );
}
