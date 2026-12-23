"use client";

import { motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleWishlist } from "@/actions/account";
import { HeartIcon } from "@/components/ui/icons";
import { toast } from "@/components/ui/toaster";

export function WishButton({ productId, name, initial, className = "" }: { productId: string; name: string; initial: boolean; className?: string }) {
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  const toggle = () =>
    start(async () => {
      const before = saved;
      setSaved(!before);
      try {
        const r = await toggleWishlist(productId);
        setSaved(r.saved);
        if (!r.signedIn) {
          toast("Хадгалахын тулд нэвтэрнэ үү.", { tone: "error" });
          router.push(`/login?next=${encodeURIComponent(pathname)}`);
        } else toast(r.saved ? "Хүслийн жагсаалтад нэмлээ." : "Хүслийн жагсаалтаас хаслаа.", r.saved ? { action: { label: "Харах", href: "/account/wishlist" } } : {});
      } catch {
        setSaved(before);
        toast("Хадгалж чадсангүй. Дахин оролдоно уу.", { tone: "error" });
      }
    });

  return (
    <motion.button type="button" onClick={toggle} disabled={pending} whileTap={{ scale: 0.8 }} aria-pressed={saved} aria-label={`${name}: хүслийн жагсаалтад хадгалах`} className={`icon-btn bg-paper text-ink shadow-sm hover:bg-ink hover:text-paper ${saved ? "!text-blue hover:!text-paper" : ""} ${className}`}>
      <HeartIcon filled={saved} />
    </motion.button>
  );
}
