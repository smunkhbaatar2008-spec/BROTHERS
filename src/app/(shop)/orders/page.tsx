import type { Metadata } from "next";
import Link from "next/link";
import { LookupForm } from "@/components/order/lookup-form";
import { SHOP } from "@/config/shop";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Захиалга шалгах", robots: { index: false } };

export default async function OrderLookupPage() {
  const user = await getUser();
  return (
    <div className="wrap max-w-lg pt-12 sm:pt-20">
      <h1 className="h-page">Захиалга шалгах</h1>
      <p className="mb-8 mt-4 text-lg">Бүртгэл хэрэггүй. Захиалгын дугаар, утсаа бичээд явцыг нь хараарай.</p>
      <LookupForm />
      <p className="mt-6 text-mute">
        {user ? <><Link href="/account/orders" className="link text-ink">Миний бүх захиалга</Link> бүртгэл дотор тань бий. </> : null}
        Дугаараа мартсан бол {SHOP.phone} руу залгаарай.
      </p>
    </div>
  );
}
