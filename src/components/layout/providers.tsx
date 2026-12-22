"use client";

import { MotionConfig } from "framer-motion";
import { FlyLayer } from "@/components/cart/fly-layer";
import { Toaster } from "@/components/ui/toaster";
import { NavProgress } from "./nav-progress";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <NavProgress />
      {children}
      <FlyLayer />
      <Toaster />
    </MotionConfig>
  );
}
