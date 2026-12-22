"use client";

import { useId, useState } from "react";
import { useFormStatus } from "react-dom";
import { EyeIcon, EyeOffIcon } from "./icons";

type FieldProps = { label: string; name: string; error?: string; hint?: string; className?: string };

export function Field({ label, name, error, hint, className, ...input }: FieldProps & Omit<React.ComponentProps<"input">, "name">) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const secret = input.type === "password";
  const field = <input id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-d` : undefined} className={`input ${secret ? "!pr-12" : ""}`} {...input} type={secret && visible ? "text" : input.type} />;
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      {secret ? (
        <div className="relative">
          {field}
          <button type="button" onClick={() => setVisible((v) => !v)} aria-controls={id} aria-label={visible ? "Бичсэнийг нуух" : "Бичсэнийг харах"} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-lg text-mute transition-colors hover:text-ink">
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
      ) : field}
      <Note id={`${id}-d`} error={error} hint={hint} />
    </div>
  );
}

export function TextArea({ label, name, error, hint, className, ...input }: FieldProps & Omit<React.ComponentProps<"textarea">, "name">) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      <textarea id={id} name={name} rows={4} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-d` : undefined} className="input" {...input} />
      <Note id={`${id}-d`} error={error} hint={hint} />
    </div>
  );
}

export function Select({ label, name, error, hint, className, children, ...input }: FieldProps & Omit<React.ComponentProps<"select">, "name">) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-d` : undefined} className="input" {...input}>{children}</select>
      <Note id={`${id}-d`} error={error} hint={hint} />
    </div>
  );
}

export const Note = ({ id, error, hint }: { id?: string; error?: string; hint?: string }) =>
  error ? <p id={id} className="mt-1.5 text-sm font-medium text-danger">{error}</p> : hint ? <p id={id} className="mt-1.5 text-sm text-mute">{hint}</p> : null;

export function FormMessage({ state }: { state: { ok?: boolean; message?: string } | null }) {
  if (!state?.message) return null;
  return <p role={state.ok ? "status" : "alert"} className={`rounded-lg px-4 py-3 font-medium ${state.ok ? "bg-[#e2f3e8] text-ok" : "bg-[#fde9e8] text-danger"}`}>{state.message}</p>;
}

export function SubmitButton({ children, pendingText = "Түр хүлээнэ үү…", className = "btn-primary", ...rest }: React.ComponentProps<"button"> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" {...rest} disabled={pending || rest.disabled} className={className}>{pending ? pendingText : children}</button>;
}
