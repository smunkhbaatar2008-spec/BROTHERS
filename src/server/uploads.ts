import "server-only";
import path from "node:path";

/** Оруулсан зураг public дотор биш энд хадгалагдана: Next.js build-ийн дараа public-д нэмсэн файлыг үйлчилдэггүй */
export const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");

/** Зөвхөн өөрсдийн үүсгэсэн нэрийг зөвшөөрнө (path traversal-аас сэргийлнэ) */
export const uploadPath = (name: string) => (/^[0-9a-f-]{36}\.webp$/.test(name) ? path.join(UPLOAD_DIR, name) : null);
