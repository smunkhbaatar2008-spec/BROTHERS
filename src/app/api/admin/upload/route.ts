import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { getUser } from "@/lib/auth";
import { UPLOAD_DIR, uploadPath } from "@/server/uploads";

const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(req: Request) {
  const user = await getUser();
  if (user?.role !== "ADMIN") return Response.json({ error: "Админ эрх шаардлагатай." }, { status: 403 });
  // Хэт том биеийг санах ойд уншихаас өмнө зогсооно
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 100_000) return Response.json({ error: "Зураг 8 MB-аас бага байх ёстой." }, { status: 413 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Зураг сонгоно уу." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Зураг 8 MB-аас бага байх ёстой." }, { status: 413 });
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (!format || !["jpeg", "png", "webp", "heif"].includes(format)) throw new Error("format");
    // Дахин шифрлэснээр EXIF (байршил г.м.) болон хортой агуулга хасагдана
    const out = await image.rotate().resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
    const name = `${randomUUID()}.webp`;
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(uploadPath(name)!, out);
    return Response.json({ url: `/uploads/${name}` });
  } catch {
    return Response.json({ error: "Зургийг уншиж чадсангүй. JPG, PNG эсвэл WebP оруулна уу." }, { status: 400 });
  }
}
