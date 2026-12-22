import { DELIVERY } from "@/config/shop";

export const ORDER_STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Шинэ",
  CONFIRMED: "Баталгаажсан",
  SHIPPED: "Хүргэлтэд гарсан",
  DELIVERED: "Хүлээлгэн өгсөн",
  CANCELLED: "Цуцлагдсан",
};
/** Админ ямар төлөвөөс ямар төлөв рүү шилжүүлж болох вэ. Цуцалсан захиалга дахин нээгдэхгүй (купоны тоо буцсан тул). */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "PENDING", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CONFIRMED", "CANCELLED"],
  DELIVERED: ["SHIPPED"],
  CANCELLED: [],
};

export const PAYMENT_STATUSES = ["UNPAID", "PAID", "TEST_PAID", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  UNPAID: "Төлөгдөөгүй",
  PAID: "Төлөгдсөн",
  TEST_PAID: "Туршилт: мөнгө шилжээгүй",
  REFUNDED: "Буцаан олгосон",
};

export const PAYMENT_METHODS = ["QPAY", "BANK_TRANSFER"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = { QPAY: "QPay", BANK_TRANSFER: "Дансаар шилжүүлэх" };

export const DELIVERY_METHODS = Object.keys(DELIVERY) as [keyof typeof DELIVERY, ...(keyof typeof DELIVERY)[]];
export type DeliveryMethod = keyof typeof DELIVERY;

export const SORTS = { new: "Шинэ нь эхэндээ", "price-asc": "Үнэ: багаас их", "price-desc": "Үнэ: ихээс бага", sale: "Хямдралтай нь эхэндээ" } as const;
export type Sort = keyof typeof SORTS;

export const UB_DISTRICTS = ["Баянгол", "Баянзүрх", "Сонгинохайрхан", "Сүхбаатар", "Хан-Уул", "Чингэлтэй", "Налайх", "Багануур", "Багахангай"];
export const PROVINCES = ["Архангай", "Баян-Өлгий", "Баянхонгор", "Булган", "Говь-Алтай", "Говьсүмбэр", "Дархан-Уул", "Дорноговь", "Дорнод", "Дундговь", "Завхан", "Орхон", "Өвөрхангай", "Өмнөговь", "Сүхбаатар", "Сэлэнгэ", "Төв", "Увс", "Ховд", "Хөвсгөл", "Хэнтий"];
