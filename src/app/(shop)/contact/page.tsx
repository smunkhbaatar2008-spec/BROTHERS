import type { Metadata } from "next";
import { ContactForm } from "@/components/layout/contact-form";
import { SHOP } from "@/config/shop";

export const metadata: Metadata = { title: "Холбоо барих", description: "BROTHERS дэлгүүрийн утас, имэйл, хаяг, ажлын цаг." };

export default function ContactPage() {
  return (
    <div className="wrap pt-10 sm:pt-14">
      <h1 className="h-page mb-8">Холбоо барих</h1>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <dl className="space-y-5 text-lg">
          <div><dt className="text-base text-mute">Утас</dt><dd><a href={`tel:+976${SHOP.phone.replace(/\D/g, "")}`} className="link font-semibold">{SHOP.phone}</a></dd></div>
          <div><dt className="text-base text-mute">Имэйл</dt><dd><a href={`mailto:${SHOP.email}`} className="link font-semibold">{SHOP.email}</a></dd></div>
          <div><dt className="text-base text-mute">Хаяг</dt><dd>{SHOP.address}</dd></div>
          <div><dt className="text-base text-mute">Ажлын цаг</dt><dd>{SHOP.hours}</dd></div>
          <div><dt className="text-base text-mute">Сошиал</dt><dd className="flex gap-4">{SHOP.socials.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className="link">{s.name}</a>)}</dd></div>
        </dl>
        <ContactForm />
      </div>
    </div>
  );
}
