import { LinksMark } from "@/components/ui/logo";
import { LEAD_DAYS, RETURN_DAYS } from "@/config/shop";

const ITEMS = ["BROTHERS", "Ах дүүс шиг салшгүй", "21 аймагт хүргэнэ", `${LEAD_DAYS.min}–${LEAD_DAYS.max} хоногт ирнэ`, `${RETURN_DAYS} хоногт солино`, "Худи · Пүүз · Цүнх"];

/** Хажуу тийш тасралтгүй гүйх тууз. Хоёр ижил хэсэг -50% шилжихэд үл мэдэгдэх давтагдана. */
export function Marquee() {
  return (
    <div aria-hidden="true" className="on-dark relative z-10 -mt-px overflow-hidden bg-blue py-4 text-white sm:py-5">
      <div className="marquee flex w-max">
        {[0, 1].map((k) => (
          <ul key={k} className="flex shrink-0 items-center">
            {ITEMS.map((t) => (
              <li key={t} className="flex items-center">
                <span className="display whitespace-nowrap px-6 text-2xl sm:px-8 sm:text-3xl">{t}</span>
                <LinksMark className="h-5 w-auto text-white sm:h-6" blue="#0c0d10" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
