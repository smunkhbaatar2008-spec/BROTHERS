import type { Metadata } from "next";
import Link from "next/link";
import { ChevronIcon } from "@/components/ui/icons";
import { DELIVERY, LEAD_DAYS, RETURN_DAYS } from "@/config/shop";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Түгээмэл асуулт", description: "Захиалга, төлбөр, хүргэлт, буцаалтын талаарх түгээмэл асуулт, хариулт." };

const FAQ: [string, string][] = [
  ["Бүртгэлгүйгээр захиалж болох уу?", "Болно. Утас, хаягаа бичээд шууд захиална. Явцаа «Захиалга шалгах» хуудсаар захиалгын дугаар, утсаараа харна. Бүртгэлтэй бол бүх захиалга профайл дотор хадгалагдана."],
  ["Хүргэлт хэд хоног болох вэ?", `Захиалснаас хойш ${LEAD_DAYS.min}–${LEAD_DAYS.max} хоног. Бараа захиалгаар ирдэг тул энэ хугацаа шаардлагатай. Тооцоолсон өдрөө захиалгын хуудаснаасаа харна.`],
  ["Хүргэлтийн төлбөр хэд вэ?", `Улаанбаатарт ${formatPrice(DELIVERY.UB.fee)}, ${formatPrice(DELIVERY.UB.freeFrom)}-өөс дээш захиалгад үнэгүй. Орон нутагт ${formatPrice(DELIVERY.RURAL.fee)}.`],
  ["Ямар төлбөрийн хэлбэртэй вэ?", "QPay болон дансаар шилжүүлэх. Дансаар шилжүүлсэн бол ажилтан гүйлгээг шалгаж баталгаажуулна."],
  ["Размер таарахгүй бол яах вэ?", `Хүлээн авснаас хойш ${RETURN_DAYS} хоногийн дотор, өмсөөгүй, шошготой нь байвал өөр размераар солино.`],
  ["Купоныг хаана ашиглах вэ?", "Сагсны хуудсанд купон кодоо бичээд «Ашиглах» дарна. Нэг захиалгад нэг купон хэрэглэнэ."],
  ["Захиалгаа цуцалж болох уу?", "Хүргэлтэд гарахаас өмнө бидэнтэй утсаар холбогдож цуцална."],
];

export default function FaqPage() {
  return (
    <div className="wrap max-w-4xl pt-10 sm:pt-14">
      <h1 className="h-page mb-8">Түгээмэл асуулт</h1>
      <div className="border-t border-line">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group border-b border-line">
            <summary className="flex list-none items-center justify-between gap-4 py-5 text-lg font-semibold transition-colors hover:text-blue [&::-webkit-details-marker]:hidden">
              {q}<ChevronIcon className="size-6 shrink-0 transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <p className="max-w-[65ch] pb-6 text-lg leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
      <p className="mt-8 text-lg">Хариултаа олсонгүй юу? <Link href="/contact" className="link font-semibold">Бидэнд бичээрэй</Link>.</p>
    </div>
  );
}
