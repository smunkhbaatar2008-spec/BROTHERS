import Link from "next/link";
import { discountPercent, formatPrice } from "@/lib/format";
import { StarIcon } from "./icons";
import { LinksMark } from "./logo";

export function Price({ price, salePrice, large }: { price: number; salePrice: number | null; large?: boolean }) {
  const off = discountPercent(price, salePrice);
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2.5 tabular-nums ${large ? "text-3xl" : "text-base"}`}>
      {off > 0 && <span className="sr-only">Хямдарсан үнэ</span>}
      <span className={`font-bold ${off ? "text-blue" : ""}`}>{formatPrice(off ? salePrice! : price)}</span>
      {off > 0 && (
        <>
          <span className="sr-only">Өмнөх үнэ</span>
          <s className={`text-mute ${large ? "text-xl" : "text-sm"}`}>{formatPrice(price)}</s>
        </>
      )}
    </p>
  );
}

export function Stars({ value, className = "size-4" }: { value: number; className?: string }) {
  return (
    <span role="img" aria-label={`5-аас ${value.toFixed(1)} од`} className="inline-flex gap-0.5 text-blue">
      {[1, 2, 3, 4, 5].map((i) => <StarIcon key={i} className={className} filled={i <= Math.round(value)} />)}
    </span>
  );
}

export const SampleTag = ({ children = "Жишээ" }: { children?: React.ReactNode }) => (
  <span className="inline-block rounded border border-current px-1.5 py-0.5 text-xs font-semibold leading-none">{children}</span>
);

export function EmptyState({ title, text, action }: { title: string; text: string; action?: { label: string; href: string } }) {
  return (
    <div className="flex flex-col items-start gap-4 border-y border-line py-14 sm:items-center sm:text-center">
      <LinksMark className="h-12 w-auto" blue="#2340ff" />
      <h2 className="display text-3xl sm:text-4xl">{title}</h2>
      <p className="max-w-md text-mute">{text}</p>
      {action && <Link href={action.href} className="btn-primary mt-1">{action.label}</Link>}
    </div>
  );
}

const TONES = { neutral: "bg-mist text-ink", blue: "bg-blue-tint text-blue-deep", ok: "bg-[#e2f3e8] text-ok", danger: "bg-[#fde9e8] text-danger", warn: "bg-[#fff1cf] text-[#6b4700]" };
export type Tone = keyof typeof TONES;
export const Badge = ({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-semibold ${TONES[tone]}`}>{children}</span>
);
export const ORDER_TONE: Record<string, Tone> = { PENDING: "warn", CONFIRMED: "blue", SHIPPED: "blue", DELIVERED: "ok", CANCELLED: "danger" };
export const PAYMENT_TONE: Record<string, Tone> = { UNPAID: "warn", PAID: "ok", TEST_PAID: "neutral", REFUNDED: "neutral" };
