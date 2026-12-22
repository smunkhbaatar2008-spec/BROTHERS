import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/account/auth-forms";
import { getUser } from "@/lib/auth";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Бүртгүүлэх", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next);
  return (
    <div className="wrap max-w-md pt-12 sm:pt-20">
      <h1 className="h-page mb-8">Бүртгүүлэх</h1>
      <RegisterForm next={next} />
    </div>
  );
}
