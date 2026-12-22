import { quoteSchema } from "@/lib/validation";
import { quoteCart } from "@/server/pricing";

export async function POST(req: Request) {
  const parsed = quoteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Сагсны мэдээлэл буруу байна." }, { status: 400 });
  return Response.json(await quoteCart(parsed.data), { headers: { "Cache-Control": "no-store" } });
}
