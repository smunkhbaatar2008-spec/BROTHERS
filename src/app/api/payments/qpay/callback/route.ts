import { db } from "@/lib/db";
import { syncPayment } from "@/server/payments/qpay";

/** QPay энэ хаягийг дуудна. Агуулгад нь итгэхгүй, төлбөрийг QPay-ээс өөрөө асууж шалгана. */
async function handle(req: Request) {
  const number = new URL(req.url).searchParams.get("order");
  const order = number ? await db.order.findUnique({ where: { number }, select: { id: true } }) : null;
  if (!order) return new Response("NOT_FOUND", { status: 404 });
  try {
    await syncPayment(order.id);
    return new Response("SUCCESS");
  } catch (e) {
    console.error("QPay callback:", e);
    return new Response("ERROR", { status: 502 });
  }
}
export { handle as GET, handle as POST };
