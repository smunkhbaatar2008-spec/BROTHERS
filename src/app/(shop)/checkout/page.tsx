import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/checkout-form";
import { getUser } from "@/lib/auth";
import { isQPayTest } from "@/server/payments/qpay";

export const metadata: Metadata = { title: "Захиалга өгөх", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getUser();
  return (
    <div className="wrap pt-10 sm:pt-14">
      <h1 className="h-page mb-8">Захиалга өгөх</h1>
      <CheckoutForm defaults={{ name: user?.name ?? "", phone: user?.phone ?? "", email: user?.email ?? "" }} qpayTest={isQPayTest()} guest={!user} />
    </div>
  );
}
