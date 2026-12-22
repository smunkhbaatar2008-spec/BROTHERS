import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="py-10">
      <h1 className="h-section">Олдсонгүй</h1>
      <p className="mt-3 text-mute">Энэ бичлэг устсан эсвэл хаяг буруу байна.</p>
      <Link href="/admin" className="btn-primary mt-6">Тойм руу буцах</Link>
    </div>
  );
}
