# BROTHERS онлайн дэлгүүр

Эрэгтэй хувцас, пүүз, аксессуарын дэлгүүр. Next.js 16 (App Router), TypeScript, Tailwind CSS 4, React Three Fiber, Framer Motion, Prisma 7 + SQLite, Auth.js (`next-auth` 4), Zod.

## 1. Суулгах

Node.js 20.19 эсвэл түүнээс шинэ хувилбар хэрэгтэй.

```bash
npm install
```

`.env.example` файлыг `.env` нэрээр хуулж утгуудыг нь бөглөнө:

| Хувьсагч | Тайлбар |
| --- | --- |
| `DATABASE_URL` | SQLite файлын зам. Жишээ: `file:./prisma/dev.db` |
| `NEXTAUTH_SECRET` | Санамсаргүй урт нууц. Үүсгэх: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `NEXTAUTH_URL` | Сайтын хаяг. Локал дээр `http://localhost:3000` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Анхны админ. Хоосон бол үүсгэхгүй |
| `QPAY_*` | 4-р хэсгийг үзнэ үү |

Дараа нь өгөгдлийн санг үүсгэж, 300 жишээ бараагаар дүүргэнэ:

```bash
npm run setup
```

## 2. Ажиллуулах

```bash
npm run dev      # хөгжүүлэлт, http://localhost:3000
npm run build    # production build
npm start        # build хийснийг ажиллуулах
```

Бусад команд:

| Команд | Үүрэг |
| --- | --- |
| `npm run lint`, `npm run typecheck` | Кодын шалгалт |
| `npm run db:studio` | Өгөгдлийн санг хөтчөөр харах |
| `npm run db:migrate` | `schema.prisma` өөрчилсний дараа шинэ migration үүсгэх |
| `npm run db:seed -- --reset` | Каталогийг жишээ бараагаар дахин үүсгэх. **Бүх бараа, ангиллыг устгана** |
| `npm run catalog:add` | Дутуу жишээ бараа, ангиллыг нэмэх. Одоо байгаа бараа, захиалгыг устгахгүй |
| `npm run images:generate` | Дутуу жишээ зургийг зурах (`-- --all`: бүгдийг дахин) |

Туршилтын купон: `BROTHERS10` (10%, 100,000₮-өөс дээш), `AHDUU20` (20,000₮, 150,000₮-өөс дээш), `DUUSSAN` (хугацаа нь дууссан, алдаа шалгахад).

## 3. Админ үүсгэх

`npm run setup` нь `.env`-ийн `ADMIN_EMAIL`, `ADMIN_PASSWORD`-оор админ үүсгэнэ. Дараа нь шинээр нэмэх, нууц үг сэргээх бол:

```bash
npm run admin:create -- admin@tanii-domain.mn "урт-нууц-үг"
```

Нэвтрээд `/admin` хаягаар орно. Эрхийг хуудас, үйлдэл бүр дээр сервер талд өгөгдлийн сангаас шалгадаг.

## 4. QPay холбох

Анхдагчаар `QPAY_MODE="test"`. Энэ горимд QPay руу хүсэлт явахгүй, мөнгө шилжихгүй. Дэлгэц дээр «Туршилт» гэж тэмдэглэгдэж, захиалга «Туршилт: мөнгө шилжээгүй» төлөвтэй болно. Орлогод тооцогдохгүй.

Жинхэнэ горимд шилжүүлэх:

1. QPay-тэй мерчант гэрээ хийж `username`, `password`, `invoice_code` авна.
2. `.env`-д бичнэ:
   ```
   QPAY_MODE="live"
   QPAY_BASE_URL="https://merchant.qpay.mn/v2"
   QPAY_USERNAME="..."
   QPAY_PASSWORD="..."
   QPAY_INVOICE_CODE="..."
   ```
3. `NEXTAUTH_URL` нь интернэтээс хандах боломжтой `https://` хаяг байх ёстой. QPay `/api/payments/qpay/callback` руу мэдэгдэл илгээнэ.
4. Серверээ дахин асаагаад бага дүнтэй бодит захиалгаар шалгана.

Callback ирэхэд түүний агуулгад итгэхгүй, төлбөрийг QPay-ийн `/payment/check`-ээс асууж дүнг тулгасны дараа л «Төлөгдсөн» болгоно. Код нь `src/server/payments/qpay/` дотор: `live.ts` (жинхэнэ), `mock.ts` (туршилт), `index.ts` (нийтлэг логик).

Дансаар шилжүүлсэн төлбөрийг админ захиалгын хуудаснаас гараар баталгаажуулна.

## 5. Өөрийн мэдээллээр солих

- `src/config/shop.ts`: утас, имэйл, хаяг, сошиал, данс, хүргэлтийн үнэ, бараа ирэх хугацаа (`LEAD_DAYS`), буцаалтын хоног. Жинхэнэ данс оруулсны дараа `isPlaceholder: false` болгоно.
- `src/app/(shop)/about`, `faq`, `shipping`: танилцуулга ба нөхцөлийн текст.
- Нэг хуудсанд гарах барааны тоо (`PAGE_SIZE`), захиалгын түүх хадгалах хугацаа (`ORDER_KEEP_DAYS`): мөн `src/config/shop.ts`.
- Хайлтын өөр нэршил («гутал» → «пүүз» гэх мэт): `src/lib/fuzzy.ts` доторх `SYNONYMS`. Шинэ төрлийн бараа нэмбэл энд нэрийг нь нэмээрэй.
- Бараа, зураг, купон: админ хэсгээс.
- Жишээ сэтгэгдэл: админ → «Зурвас, сэтгэгдэл» хэсгээс устгана.
- `public/images/hero-links.webp`, `og.jpg`: 3D-ийн нөөц зураг, сошиалд хуваалцах зураг.

Фонт солих бол Ө, Ү, ₮ тэмдэгттэй эсэхийг заавал шалгаарай. Олон фонтод байдаггүй.

## 6. Интернэтэд байршуулах

SQLite болон оруулсан зураг (`storage/uploads`) дискэнд хадгалагддаг тул **байнгын дисктэй сервер (VPS)** хэрэгтэй.

```bash
npm ci
npm run setup          # анх удаа. Дараагийн шинэчлэлтэд: npm run db:deploy
npm run build
npm install -g pm2
pm2 start npm --name brothers -- start
```

1. Nginx эсвэл Caddy-г 3000 порт руу чиглүүлж, HTTPS тохируулна.
2. Прокси нь `X-Forwarded-For` толгойг хэрэглэгчийн жинхэнэ IP-гаар **дарж бичдэг** байх ёстой (Nginx: `proxy_set_header X-Forwarded-For $remote_addr;`). Оролдлогын хязгаарлалт үүн дээр тулгуурладаг.
3. Nginx-д `client_max_body_size 10m;` тавина (зураг оруулахад).
4. `.env` дэх `NEXTAUTH_URL`-ийг жинхэнэ домэйн болгоно. Үүний дараа дахин build хийнэ.
5. `prisma/dev.db` болон `storage/uploads`-ыг өдөр бүр нөөцөлнө.

Дууссан (хүлээлгэн өгсөн, цуцалсан) захиалга 3 сарын дараа өөрөө устна: сервер асахад болон 12 цаг тутам шалгана (`src/server/cleanup.ts`). Санхүүгийн тайланд хэрэгтэй бол устахаас нь өмнө нөөцөлж аваарай.

Vercel зэрэг serverless орчинд диск хадгалагдахгүй. Тэнд байршуулах бол PostgreSQL руу шилжиж, зургийг S3 төрлийн хадгалалт руу гаргах (`src/app/api/admin/upload` ба `src/server/uploads.ts`) шаардлагатай.

## 7. PostgreSQL руу шилжих

1. `npm i @prisma/adapter-pg pg`
2. `prisma/schema.prisma`: `provider = "postgresql"`
3. `src/lib/db.ts`: файл доторх тайлбарын дагуу `createAdapter`-ийг солино.
4. `.env`: `DATABASE_URL="postgresql://..."`
5. `prisma/migrations` хавтсыг устгаад `npm run db:migrate -- --name init` ажиллуулна.

Схемд SQLite-д хамаарах зүйл ашиглаагүй тул бусад код өөрчлөгдөхгүй. Хуучин өгөгдлийг тусад нь зөөнө.

## 8. Бүтэц

```
prisma/            схем, migration, seed, жишээ каталог
scripts/           админ үүсгэх, жишээ зураг зурах
src/app/(shop)/    хэрэглэгчийн хуудсууд
src/app/admin/     админ
src/actions/       server action-ууд
src/server/        үнэ тооцоо, захиалга, каталог, QPay
src/lib/           нэвтрэлт, Zod, формат, өгөгдлийн сан
src/components/    интерфэйс
```

Үнэ, хямдрал, хүргэлтийг зөвхөн `src/server/pricing.ts`, `orders.ts` тооцно. Клиентээс зөвхөн хувилбарын ID ба тоо ирнэ.
