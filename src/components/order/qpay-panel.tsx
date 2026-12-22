"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { checkPayment, finishTestPayment } from "@/actions/checkout";

type Props = { number: string; orderKey?: string; isTest: boolean; qr: string; links: { name: string; link: string }[] };

export function QPayPanel({ number, orderKey, isTest, qr, links }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  // Жинхэнэ горимд төлбөр орсныг 6 секунд тутам өөрөө шалгана
  useEffect(() => {
    if (isTest) return;
    const id = setInterval(async () => {
      if (document.hidden) return;
      const r = await checkPayment(number, orderKey).catch(() => null);
      if (r?.paid) router.refresh();
    }, 6000);
    return () => clearInterval(id);
  }, [isTest, number, orderKey, router]);

  const run = () =>
    start(async () => {
      try {
        if (isTest) {
          const r = await finishTestPayment(number, orderKey);
          setMessage(r.ok ? "" : "Туршилтыг дуусгаж чадсангүй. Хуудсаа сэргээнэ үү.");
        } else {
          const r = await checkPayment(number, orderKey);
          setMessage(r.message);
        }
        router.refresh();
      } catch {
        setMessage("Сервертэй холбогдож чадсангүй. Дахин оролдоно уу.");
      }
    });

  return (
    <div>
      {isTest && (
        <p className="mb-5 rounded-lg bg-[#ffd666] px-4 py-3 font-semibold text-[#4a3200]">Туршилтын горим: энэ QR жинхэнэ биш, мөнгө шилжихгүй.</p>
      )}
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <div className="relative shrink-0">
          {/* Сервер дээр үүсгэсэн SVG data URL тул next/image шаардлагагүй */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt={isTest ? "Туршилтын QR код" : "QPay төлбөрийн QR код"} width={208} height={208} className={`rounded-lg border border-line bg-white p-2 ${isTest ? "opacity-30" : ""}`} />
          {isTest && <span className="absolute inset-0 grid place-items-center"><span className="display -rotate-12 rounded bg-[#ffd666] px-4 py-2 text-3xl text-[#4a3200]">Туршилт</span></span>}
        </div>
        <div className="w-full">
          <p>{isTest ? "Дараах товч төлбөрийн алхмыг дуурайж, захиалгыг «Туршилт» гэж тэмдэглэнэ. Орлогод тооцогдохгүй." : "Банкныхаа апп-аар QR-ыг уншуулж төлнө үү. Төлбөр ормогц энэ хуудас өөрөө шинэчлэгдэнэ."}</p>
          <button type="button" onClick={run} disabled={pending} className="btn-primary mt-4 w-full sm:w-auto">{pending ? "Түр хүлээнэ үү…" : isTest ? "Туршилтын төлбөрийг дуусгах" : "Төлбөр шалгах"}</button>
          <p role="status" className="mt-3 min-h-6 font-medium">{message}</p>
          {links.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2 sm:hidden">
              {links.map((l) => <li key={l.name}><a href={l.link} className="chip">{l.name}</a></li>)}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
