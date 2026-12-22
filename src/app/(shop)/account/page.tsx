import type { Metadata } from "next";
import { PasswordForm, ProfileForm } from "@/components/account/profile-forms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Профайл", robots: { index: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser("/account");
  const { denied } = await searchParams;
  return (
    <>
      {denied && <p role="alert" className="mb-6 rounded-lg bg-[#fde9e8] px-4 py-3 font-medium text-danger">Админ хэсэгт нэвтрэх эрх танд байхгүй байна.</p>}
      <h1 className="h-page mb-8">Сайн уу, {user.name}</h1>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <ProfileForm name={user.name} email={user.email} phone={user.phone ?? ""} />
        <PasswordForm />
      </div>
    </>
  );
}
