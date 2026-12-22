import Link from "next/link";

export function NotFoundView() {
  return (
    <div className="wrap py-20 sm:py-28">
      <p className="display text-[clamp(8rem,34vw,20rem)] leading-[0.8] text-blue" aria-hidden="true">404</p>
      <h1 className="h-section mt-6">Энэ хуудас олдсонгүй</h1>
      <p className="mt-3 max-w-md text-lg text-mute">Хаяг буруу, эсвэл бараа зарагдахаа больсон байж магадгүй.</p>
      <div className="mt-7 flex flex-wrap gap-3"><Link href="/products" className="btn-primary">Бүх барааг үзэх</Link><Link href="/" className="btn-outline">Нүүр хуудас</Link></div>
    </div>
  );
}
