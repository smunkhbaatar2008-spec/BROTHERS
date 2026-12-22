import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "Сагс", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="wrap pt-10 sm:pt-14">
      <h1 className="h-page mb-8">Сагс</h1>
      <CartView />
    </div>
  );
}
