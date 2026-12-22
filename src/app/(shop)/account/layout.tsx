import { AccountNav } from "@/components/account/account-nav";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap max-w-6xl pt-10 sm:pt-14">
      <AccountNav />
      {children}
    </div>
  );
}
