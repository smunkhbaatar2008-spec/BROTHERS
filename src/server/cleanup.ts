import { ORDER_KEEP_DAYS } from "@/config/shop";
import { db } from "@/lib/db";

/**
 * Дууссан захиалгын түүхийг ORDER_KEEP_DAYS хоногийн дараа устгана (бараа, төлөв, төлбөрийн мөр нь хамт устна).
 * Дуусаагүй захиалгыг хэзээ ч устгахгүй: мөнгө, хүргэлт нь хүлээгдэж байж болно.
 */
export async function purgeOldOrders(now = new Date()) {
  const { count } = await db.order.deleteMany({
    where: { status: { in: ["DELIVERED", "CANCELLED"] }, updatedAt: { lt: new Date(now.getTime() - ORDER_KEEP_DAYS * 86_400_000) } },
  });
  if (count) console.log(`Хугацаа дууссан ${count} захиалгыг түүхээс устгалаа.`);
  return count;
}
