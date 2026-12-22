import { LEAD_DAYS } from "@/config/shop";
import { arrivalRange } from "@/lib/format";

/** Бараа захиалгаар ирдэг тул хугацааг худалдан авахаас өмнө, дараа нь сануулна. from: захиалсан өдөр */
export function LeadNotice({ from, className = "" }: { from?: Date; className?: string }) {
  return (
    <p className={`flex items-start gap-3 rounded-lg bg-[#fff1cf] px-4 py-3 text-[#4a3200] ${className}`}>
      <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
      <span>
        <b>{LEAD_DAYS.min}–{LEAD_DAYS.max} хоногт ирнэ.</b> {from ? <>Тооцоолсон хугацаа: {arrivalRange(from)}.</> : <>Бараа захиалгаар ирдэг. Өнөөдөр захиалбал {arrivalRange(new Date())}.</>}
      </span>
    </p>
  );
}
