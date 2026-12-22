import { readFile } from "node:fs/promises";
import { uploadPath } from "@/server/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const file = uploadPath((await params).name);
  const data = file ? await readFile(file).catch(() => null) : null;
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
}
