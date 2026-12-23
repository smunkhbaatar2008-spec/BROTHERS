import sharp from "sharp";
import { getUser } from "@/lib/auth";
import { saveUpload } from "@/server/uploads";

// Vercel нь функц руу ирэх хүсэлтийг 4.5 MB-аар хязгаарладаг
const MAX_BYTES = 4 * 1024 * 1024;
const TOO_BIG = "Зураг 4 MB-аас бага байх ёстой.";

export async function POST(req: Request) {
  const user = await getUser();
  if (user?.role !== "ADMIN") return Response.json({ error: "Админ эрх шаардлагатай." }, { status: 403 });
  // Хэт том биеийг санах ойд уншихаас өмнө зогсооно
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 100_000) return Response.json({ error: TOO_BIG }, { status: 413 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Зураг сонгоно уу." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: TOO_BIG }, { status: 413 });
  let out: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (!format || !["jpeg", "png", "webp", "heif"].includes(format)) throw new Error("format");
    // Дахин шифрлэснээр EXIF (байршил г.м.) болон хортой агуулга хасагдана
    out = await image.rotate().resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
  } catch {
    return Response.json({ error: "Зургийг уншиж чадсангүй. JPG, PNG эсвэл WebP оруулна уу." }, { status: 400 });
  }
  try {
    return Response.json({ url: await saveUpload(out) });
  } catch (e) {
    console.error("Зураг хадгалахад алдаа гарлаа:", e);
    return Response.json({ error: "Зургийг хадгалж чадсангүй. Дахин оролдоно уу." }, { status: 500 });
  }
}
