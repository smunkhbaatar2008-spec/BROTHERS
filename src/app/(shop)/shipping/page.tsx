import type { Metadata } from "next";
import Link from "next/link";
import { DELIVERY, LEAD_DAYS, RETURN_DAYS, SHOP } from "@/config/shop";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Хүргэлт ба буцаалтын нөхцөл", description: "Хүргэлтийн хугацаа, төлбөр, бараа солих болон буцаах нөхцөл." };

export default function ShippingPage() {
  return (
    <div className="wrap pt-10 sm:pt-14">
      <h1 className="h-page">Хүргэлт ба буцаалт</h1>
      <div className="mt-8 max-w-4xl overflow-x-auto rounded-xl border border-line" tabIndex={0} role="region" aria-label="Хүргэлтийн үнийн хүснэгт">
        <table className="table !text-base">
          <thead><tr><th scope="col">Хүргэлт</th><th scope="col">Хугацаа</th><th scope="col">Төлбөр</th></tr></thead>
          <tbody>
            {Object.values(DELIVERY).map((d) => (
              <tr key={d.label}><td className="font-semibold">{d.label}</td><td>{d.time}</td><td className="tabular-nums">{formatPrice(d.fee)}{d.freeFrom !== null && <span className="block text-sm text-mute">{formatPrice(d.freeFrom)}-өөс дээш үнэгүй</span>}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="prose-mn">
        <h2>Хүргэлтийн явц</h2>
        <p>Бараа захиалгаар ирдэг тул захиалснаас хойш {LEAD_DAYS.min}–{LEAD_DAYS.max} хоногт таны гарт очно. Бараа ирмэгц савлаж хүргэлтэд гаргана. Хүргэгч очихоосоо өмнө таны утас руу залгана. Орон нутаг руу унаанд өгсний дараа жолоочийн утсыг мэдэгдэнэ.</p>
        <h2>Солих, буцаах</h2>
        <p>Хүлээн авснаас хойш {RETURN_DAYS} хоногийн дотор дараах нөхцөлтэй барааг солих эсвэл буцааж болно.</p>
        <ul>
          <li>Өмсөөгүй, угаагаагүй, гэмтэлгүй байх.</li>
          <li>Шошго, хайрцаг, савлагаа нь бүрэн байх.</li>
          <li>Захиалгын дугаартай байх.</li>
        </ul>
        <p>Эрүүл ахуйн шалтгаанаар оймсыг задалсан бол солихгүй. Үйлдвэрийн гэмтэлтэй барааг хүргэлтийн зардалгүйгээр солино.</p>
        <h2>Мөнгө буцаах</h2>
        <p>Буцаасан барааг шалгаж хүлээн авснаас хойш ажлын 3 өдөрт төлсөн дансанд тань шилжүүлнэ.</p>
        <p>Солих, буцаахын тулд {SHOP.phone} руу залгах эсвэл <Link href="/contact" className="link">зурвас илгээнэ үү</Link>.</p>
      </div>
    </div>
  );
}
