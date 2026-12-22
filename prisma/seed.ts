import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../src/lib/db";
import { normalizeSearch } from "../src/lib/format";
import { CATEGORIES, COLORS, PRODUCTS, imageUrl, viewsOf, type CatalogItem, type ColorName } from "./catalog";
import { MORE_PRODUCTS } from "./catalog-more";

const ALL = [...PRODUCTS, ...MORE_PRODUCTS];
const DAY = 86_400_000;

/** Зохиомол сэтгэгдлүүд. Дэлгэц дээр «Жишээ» тэмдэгтэй гарна. */
const SAMPLE_REVIEWS: { slug: string; author: string; rating: number; comment: string }[] = [
  { slug: "zuzaan-daavuun-hudi", author: "Тэмүүлэн", rating: 5, comment: "Даавуу нь зузаан, угаасны дараа хэлбэрээ алдаагүй. L размер 180 см өндөрт яг таарсан." },
  { slug: "zuzaan-daavuun-hudi", author: "Билгүүн", rating: 4, comment: "Дулаахан, өнгө нь зураг дээрхтэйгээ адил. Ханцуй нь бага зэрэг урт санагдсан." },
  { slug: "court-arisan-puuz", author: "Анхбаяр", rating: 5, comment: "Арьс нь зөөлөн, эхний өдрөөсөө хөл холгоогүй. Жинстэй ч, өмдтэй ч зохиж байна." },
  { slug: "uvliin-puhovik", author: "Мөнх-Оргил", rating: 5, comment: "Өвлийн хүйтэнд ноосон цамцтай өмсөхөд хангалттай дулаан. Халаас нь том." },
  { slug: "kargo-umd", author: "Санчир", rating: 4, comment: "Халаас нь үнэхээр хэрэгтэй. Бүсэлхий нь размерын хүснэгттэй таарч байна." },
  { slug: "runner-guiltiin-puuz", author: "Дөлгөөн", rating: 5, comment: "Хөнгөн, ул нь зөөлөн. Өглөө бүр гүйхэд ашиглаж байгаа." },
  { slug: "ah-duu-printtei-futbolk", author: "Өсөхбаяр", rating: 5, comment: "Дүүтэйгээ хоёулаа авсан. Принт нь олон угаасан ч хагараагүй." },
  { slug: "udur-tutmiin-uurgevch", author: "Түвшин", rating: 4, comment: "Компьютер, ном, хувцас бүгд багтдаг. Мөрөвч нь зөөлөн." },
];

const coverOf = (c: (typeof CATEGORIES)[number]) => imageUrl(c.cover[0], (c.cover[1] || ALL.find((p) => p.slug === c.cover[0])!.colors[0]) as ColorName, "1");

async function upsertCategories() {
  const ids = new Map<string, string>();
  for (const [sortOrder, c] of CATEGORIES.entries()) {
    const data = { name: c.name, description: c.description, sortOrder, image: coverOf(c) };
    ids.set(c.slug, (await db.category.upsert({ where: { slug: c.slug }, create: { slug: c.slug, ...data }, update: data })).id);
  }
  return ids;
}

function createProduct(p: CatalogItem, categoryId: string, createdAt: Date) {
  const category = CATEGORIES.find((c) => c.slug === p.category)!;
  return db.product.create({
    data: {
      slug: p.slug, name: p.name, description: p.description, material: p.material,
      price: p.price, salePrice: p.salePrice ?? null, finalPrice: p.salePrice ?? p.price,
      searchText: normalizeSearch([p.name, category.name, p.description, p.material, ...p.colors].join(" ")),
      categoryId, createdAt,
      images: { create: p.colors.flatMap((color, ci) => viewsOf(p).map((v, vi) => ({ url: imageUrl(p.slug, color, v), alt: `${p.name}, ${color}`, colorName: color, sortOrder: ci * 10 + vi }))) },
      variants: {
        create: p.colors.flatMap((color: ColorName, ci) =>
          p.sizes.map((size, si) => ({ size, colorName: color, colorHex: COLORS[color], sortOrder: ci * 100 + si })),
        ),
      },
      reviews: { create: SAMPLE_REVIEWS.filter((r) => r.slug === p.slug).map((r, ri) => ({ authorName: r.author, rating: r.rating, comment: r.comment, isSample: true, createdAt: new Date(Date.now() - (ri + 2) * 4 * DAY) })) },
    },
  });
}

/** Ангиллууд холилдож харагдахаар огноог тараана (97 нь 300-тай харилцан анхны тоо) */
const dateOf = (i: number, now: number) => new Date(now - ((i * 97) % ALL.length) * 5 * 3600_000);

/** Одоо байгаа бараа, захиалгад хүрэхгүйгээр дутуу ангилал, барааг нэмнэ */
async function addMissing() {
  const ids = await upsertCategories();
  const existing = new Map((await db.product.findMany({ select: { id: true, slug: true } })).map((p) => [p.slug, p.id]));
  const now = Date.now();
  let added = 0;
  for (const [i, p] of ALL.entries()) {
    const id = existing.get(p.slug);
    // Хуучин барааны зөвхөн ангиллыг шинэ хуваарьт тааруулна: үнэ, зураг хэвээр
    if (id) await db.product.update({ where: { id }, data: { categoryId: ids.get(p.category)! } });
    else {
      await createProduct(p, ids.get(p.category)!, dateOf(i, now));
      added++;
    }
  }
  console.log(`${added} бараа нэмлээ. Нийт ${await db.product.count()} бараа, ${await db.category.count()} ангилал.`);
}

async function main() {
  if (process.argv.includes("--add")) return addMissing();
  if ((await db.product.count()) > 0 && !process.argv.includes("--reset")) {
    console.log("Бараа аль хэдийн байна. Дутуу жишээ барааг нэмэх: npm run catalog:add. Каталогийг бүхэлд нь дахин үүсгэх: npm run db:seed -- --reset");
  } else {
    await db.$transaction([db.product.deleteMany(), db.category.deleteMany()]);
    const ids = await upsertCategories();
    const now = Date.now();
    for (const [i, p] of ALL.entries()) await createProduct(p, ids.get(p.category)!, dateOf(i, now));

    const coupons = [
      { code: "BROTHERS10", type: "PERCENT", value: 10, minSubtotal: 100000, maxUses: null, expiresAt: null },
      { code: "AHDUU20", type: "FIXED", value: 20000, minSubtotal: 150000, maxUses: 100, expiresAt: new Date(now + 90 * 86400_000) },
      { code: "DUUSSAN", type: "PERCENT", value: 50, minSubtotal: 0, maxUses: null, expiresAt: new Date(now - 86400_000) },
    ];
    for (const c of coupons) await db.coupon.upsert({ where: { code: c.code }, create: c, update: {} });
    console.log(`${ALL.length} бараа, ${CATEGORIES.length} ангилал, ${coupons.length} купон нэмлээ.`);
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD хоосон тул админ үүсгэсэнгүй. Үүсгэх: npm run admin:create -- <имэйл> <нууц үг>");
  } else if (await db.user.findUnique({ where: { email } })) {
    console.log(`Админ бүртгэлтэй байна: ${email}`);
  } else {
    await db.user.create({ data: { email, name: "Админ", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) } });
    console.log(`Админ үүслээ: ${email}`);
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => db.$disconnect());
