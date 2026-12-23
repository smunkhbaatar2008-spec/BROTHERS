import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Бидний тухай", description: "BROTHERS бол залууст зориулсан эрэгтэй хувцас, пүүз, аксессуарын онлайн дэлгүүр." };

export default function AboutPage() {
  return (
    <>
      <div className="on-dark bg-night text-white">
        <div className="wrap grid items-center lg:grid-cols-2">
          <h1 className="display py-12 text-6xl sm:text-8xl lg:py-24">Бидний тухай</h1>
          <div className="relative h-64 lg:h-96"><Image src="/images/hero-links.webp" alt="Сүлжилдсэн хоёр холбоос" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain" /></div>
        </div>
      </div>
      <div className="wrap pt-12">
        <div className="prose-mn">
          <p className="text-2xl font-semibold leading-snug">BROTHERS бол 18–35 насны залууст зориулсан эрэгтэй хувцас, пүүз, аксессуарын онлайн дэлгүүр.</p>
          <p>Бидний тэмдэг бол сүлжилдсэн хоёр холбоос. Ах дүү, найз нөхөд хоёр тусдаа хүн ч хүнд үед бие биенээ тогтоож байдаг. Хувцас ч бас тийм байх ёстой: худи, өмд, пүүз бүр нь дангаараа болоод хамтдаа зохицно.</p>
          <h2>Юуг чухалчилдаг вэ</h2>
          <ul>
            <li>Хоорондоо зохицох цөөн өнгө: хар, цагаан, саарал, нэг тод хөх.</li>
            <li>Материал, нягтыг барааны хуудас бүр дээр ил бичнэ.</li>
            <li>Бараа бүрийг үргэлж захиалж болно. Захиалснаас хойш 7–21 хоногт ирнэ.</li>
          </ul>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/products" className="btn-primary">Бараа үзэх</Link>
          <Link href="/contact" className="btn-outline">Холбоо барих</Link>
        </div>
      </div>
    </>
  );
}
