"use client";

import { motion } from "framer-motion";

/** Scroll хийхэд зөөлөн гарч ирнэ. Хөдөлгөөн багасгах горимд зөвхөн бүдгэрэлт үлдэнэ. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div data-reveal className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
