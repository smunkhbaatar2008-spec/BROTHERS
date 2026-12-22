import { suggestProducts } from "@/server/catalog";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (!q) return Response.json({ total: 0, understood: null, products: [] });
  return Response.json(await suggestProducts(q), { headers: { "Cache-Control": "private, max-age=30" } });
}
