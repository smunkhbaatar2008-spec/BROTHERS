import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

/** Локал хөгжүүлэлтэд (BLOB_READ_WRITE_TOKEN байхгүй үед) зураг энд хадгалагдана */
export const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");

/** Зөвхөн өөрсдийн үүсгэсэн нэрийг зөвшөөрнө (path traversal-аас сэргийлнэ) */
export const uploadPath = (name: string) => (/^[0-9a-f-]{36}\.webp$/.test(name) ? path.join(UPLOAD_DIR, name) : null);

/**
 * Боловсруулсан WebP зургийг хадгалаад хаягийг буцаана.
 * BLOB_READ_WRITE_TOKEN байвал Vercel Blob руу (Vercel дээр заавал), үгүй бол локал диск рүү.
 */
export async function saveUpload(data: Buffer): Promise<string> {
  const name = `${randomUUID()}.webp`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`products/${name}`, data, { access: "public", contentType: "image/webp", addRandomSuffix: false, cacheControlMaxAge: 31_536_000 });
    return blob.url;
  }
  if (process.env.VERCEL) throw new Error("Vercel дээр BLOB_READ_WRITE_TOKEN тохируулаагүй байна.");
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(uploadPath(name)!, data);
  return `/uploads/${name}`;
}
