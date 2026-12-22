import "server-only";
import { db } from "@/lib/db";

/** Хүлээлгэн өгсөн захиалгад нь байгаа барааг хэрэглэгч нэг удаа үнэлнэ */
export async function canReview(userId: string, productId: string) {
  const [bought, reviewed] = await Promise.all([
    db.orderItem.findFirst({ where: { productId, order: { userId, status: "DELIVERED" } }, select: { id: true } }),
    db.review.findFirst({ where: { productId, userId }, select: { id: true } }),
  ]);
  return Boolean(bought) && !reviewed;
}
