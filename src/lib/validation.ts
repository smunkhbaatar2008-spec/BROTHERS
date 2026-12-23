import { z } from "zod";
import { MAX_QTY } from "@/config/shop";
import { DELIVERY_METHODS, ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES, PROVINCES, UB_DISTRICTS } from "./constants";

const text = (min: number, max: number, message: string) => z.string().trim().min(min, message).max(max, `Хамгийн ихдээ ${max} тэмдэгт`);
const emptyToNull = z.literal("").transform(() => null);

/** Монгол утас: 8 орон. +976, зай, зураасыг зөвшөөрнө */
export const phoneSchema = z
  .string()
  .transform((s) => s.replace(/[\s-]/g, "").replace(/^\+?976(?=\d{8}$)/, ""))
  .pipe(z.string().regex(/^[1-9]\d{7}$/, "Утасны дугаар 8 оронтой байна"));

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Имэйл хаягаа зөв оруулна уу").max(120));
export const passwordSchema = z
  .string()
  .min(8, "Нууц үг дор хаяж 8 тэмдэгт байна")
  // bcrypt 72 байтаас цаашхыг тоодоггүй (кирилл үсэг 2 байт)
  .refine((s) => new TextEncoder().encode(s).length <= 72, "Нууц үг хэт урт байна");

export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, "Нууц үгээ оруулна уу").max(200) });

export const registerSchema = z
  .object({ name: text(2, 60, "Нэрээ оруулна уу"), email: emailSchema, password: passwordSchema, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Нууц үг таарахгүй байна" });

export const profileSchema = z.object({ name: text(2, 60, "Нэрээ оруулна уу"), phone: z.union([emptyToNull, phoneSchema], "Утасны дугаар 8 оронтой байна") });

export const passwordChangeSchema = z
  .object({ current: z.string().min(1, "Одоогийн нууц үгээ оруулна уу").max(200), password: passwordSchema, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Нууц үг таарахгүй байна" });

const cartLines = z
  .array(z.object({ variantId: z.string().min(1).max(40), quantity: z.number().int().min(1).max(MAX_QTY) }))
  .max(50)
  .refine((l) => new Set(l.map((x) => x.variantId)).size === l.length, "Сагсанд давхардсан бараа байна");

const couponCode = z.string().trim().toUpperCase().max(30).optional().transform((s) => s || undefined);

export const quoteSchema = z.object({ lines: cartLines, couponCode, deliveryMethod: z.enum(DELIVERY_METHODS).default("UB") });

export const checkoutSchema = z
  .object({
    idempotencyKey: z.uuid(),
    lines: cartLines.refine((l) => l.length > 0, "Сагс хоосон байна"),
    couponCode,
    /** Хэрэглэгчийн дэлгэц дээр харсан дүн. Сервер үүгээр тооцохгүй, зөвхөн зөрсөн эсэхийг шалгана. */
    expectedTotal: z.number().int().min(0),
    customerName: text(2, 60, "Нэрээ оруулна уу"),
    phone: phoneSchema,
    email: z.union([emptyToNull, emailSchema], "Имэйл хаягаа зөв оруулна уу"),
    deliveryMethod: z.enum(DELIVERY_METHODS, "Хүргэлтийн төрлөө сонгоно уу"),
    region: z.string().max(40).default(""),
    address: z.string().trim().max(300, "Хамгийн ихдээ 300 тэмдэгт").default(""),
    note: z.string().trim().max(300, "Хамгийн ихдээ 300 тэмдэгт").default(""),
    paymentMethod: z.enum(PAYMENT_METHODS, "Төлбөрийн хэлбэрээ сонгоно уу"),
  })
  .superRefine((d, ctx) => {
    // Утас, хаяг хоёр ямар ч хүргэлтэд заавал
    if (d.address.length < 5 || !/\p{L}/u.test(d.address)) ctx.addIssue({ code: "custom", path: ["address"], message: "Хаягаа дэлгэрэнгүй бичнэ үү" });
    const ub = d.deliveryMethod === "UB";
    if (!(ub ? UB_DISTRICTS : PROVINCES).includes(d.region)) ctx.addIssue({ code: "custom", path: ["region"], message: ub ? "Дүүргээ сонгоно уу" : "Аймгаа сонгоно уу" });
  });
export type CheckoutInput = z.output<typeof checkoutSchema>;

export const lookupSchema = z.object({ number: z.string().trim().toUpperCase().min(1, "Захиалгын дугаараа оруулна уу").max(30), phone: phoneSchema });

export const reviewSchema = z.object({
  productId: z.string().min(1).max(40),
  rating: z.coerce.number("Од сонгоно уу").int().min(1, "Од сонгоно уу").max(5),
  comment: text(5, 1000, "Сэтгэгдлээ дор хаяж 5 тэмдэгтээр бичнэ үү"),
});
export const contactSchema = z.object({
  name: text(2, 60, "Нэрээ оруулна уу"),
  contact: text(6, 120, "Утас эсвэл имэйлээ оруулна уу"),
  message: text(10, 2000, "Зурвасаа дор хаяж 10 тэмдэгтээр бичнэ үү"),
});

// ── Админ ────────────────────────────────────────────────────
const price = z.coerce.number("Тоо оруулна уу").int("Бүхэл тоо оруулна уу").min(0, "Сөрөг байж болохгүй").max(100_000_000, "Хэт их дүн");
// Локал зам (/uploads, /images) эсвэл Vercel Blob-ийн хаяг
const imagePath = z
  .string()
  .regex(/^(\/(uploads|images)\/[\w./-]+|https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/products\/[\w.-]+)$/, "Зургийн хаяг буруу")
  .refine((s) => !s.includes(".."), "Зургийн хаяг буруу");
const slug = z.string().trim().toLowerCase().max(80).regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Зөвхөн латин жижиг үсэг, тоо, зураас");

export const categorySchema = z.object({
  name: text(2, 60, "Нэр оруулна уу"),
  slug,
  description: z.string().trim().max(200, "Хамгийн ихдээ 200 тэмдэгт").default(""),
  image: z.union([emptyToNull, imagePath], "Зургийн хаяг буруу"),
  sortOrder: z.coerce.number("Тоо оруулна уу").int().min(0).max(999).default(0),
});

export const productSchema = z
  .object({
    name: text(2, 120, "Нэр оруулна уу"),
    slug,
    description: text(10, 3000, "Тайлбарыг дор хаяж 10 тэмдэгтээр бичнэ үү"),
    material: z.string().trim().max(300, "Хамгийн ихдээ 300 тэмдэгт"),
    categoryId: z.string().min(1, "Ангилал сонгоно уу"),
    price: price.min(100, "Үнэ оруулна уу"),
    salePrice: price.min(100, "Хямдралын үнэ хэт бага").nullable(),
    isActive: z.boolean(),
    images: z.array(z.object({ url: imagePath, colorName: z.string().trim().max(40).nullable() })).min(1, "Дор хаяж нэг зураг оруулна уу").max(30, "Хамгийн ихдээ 30 зураг"),
    variants: z
      .array(
        z.object({
          id: z.string().optional(),
          size: text(1, 30, "Размер оруулна уу"),
          colorName: text(1, 40, "Өнгө оруулна уу"),
          colorHex: z.string().regex(/^#[0-9a-f]{6}$/i, "Өнгөний код буруу"),
        }),
      )
      .min(1, "Дор хаяж нэг хувилбар нэмнэ үү")
      .max(120, "Хамгийн ихдээ 120 хувилбар"),
  })
  .superRefine((d, ctx) => {
    if (d.salePrice !== null && d.salePrice >= d.price) ctx.addIssue({ code: "custom", path: ["salePrice"], message: "Хямдралын үнэ үндсэн үнээс бага байна" });
    const keys = d.variants.map((v) => `${v.size}|${v.colorName}`);
    if (new Set(keys).size !== keys.length) ctx.addIssue({ code: "custom", path: ["variants"], message: "Размер, өнгө давхардсан хувилбар байна" });
  });
export type ProductInput = z.input<typeof productSchema>;

export const couponSchema = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,30}$/, "3–30 латин үсэг, тоо"),
    type: z.enum(["PERCENT", "FIXED"]),
    value: price.min(1, "Утга оруулна уу"),
    minSubtotal: price,
    maxUses: z.union([emptyToNull, z.coerce.number().int().min(1).max(1_000_000)], "Эерэг бүхэл тоо оруулна уу"),
    expiresAt: z.union([emptyToNull, z.iso.date().transform((s) => new Date(`${s}T23:59:59+08:00`))], "Огноо буруу"),
    isActive: z.boolean(),
  })
  .refine((d) => d.type !== "PERCENT" || d.value <= 100, { path: ["value"], message: "Хувь 1–100 байна" });

export const orderStatusSchema = z.object({ orderId: z.string().min(1), status: z.enum(ORDER_STATUSES) });
export const paymentStatusSchema = z.object({ orderId: z.string().min(1), paymentStatus: z.enum(PAYMENT_STATUSES) });

// ── Туслах ───────────────────────────────────────────────────
export type FieldErrors = Record<string, string>;
export type ActionState = { ok?: boolean; message?: string; errors?: FieldErrors } | null;

/** Zod алдааг { "талбар": "анхны алдаа" } болгоно */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const i of error.issues) out[i.path.join(".") || "_"] ??= i.message;
  return out;
}
export const invalid = (error: z.ZodError): NonNullable<ActionState> => ({ ok: false, message: "Тэмдэглэсэн талбаруудыг шалгана уу.", errors: fieldErrors(error) });
