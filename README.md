# BROTHERS онлайн дэлгүүр

Эрэгтэй хувцас, пүүз, аксессуарын дэлгүүр. Next.js 16 (App Router), TypeScript, Tailwind CSS 4, React Three Fiber, Framer Motion, Prisma 7 + PostgreSQL (Neon), Vercel Blob, Auth.js (`next-auth` 4), Zod.

## 1. Суулгах

Node.js 20.19 эсвэл түүнээс шинэ хувилбар хэрэгтэй.

```bash
npm install
```

`.env.example` файлыг `.env` нэрээр хуулж утгуудыг нь бөглөнө:

| Хувьсагч | Тайлбар |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL-ийн pooled хаяг (`-pooler` орсон). [neon.tech](https://neon.tech)-д үнэгүй project үүсгээд Connect цонхноос хуулна |
| `DATABASE_URL_UNPOOLED` | Neon-ий шууд (pooler-гүй) хаяг. Migration үүгээр явна |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob-ийн токен. Локал дээр хоосон байж болно: тэгвэл зураг `storage/uploads`-д хадгалагдана |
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

## 6. Vercel дээр байршуулах

Өгөгдөл Neon PostgreSQL-д, оруулсан зураг Vercel Blob-д хадгалагдана.

1. Кодоо GitHub руу оруулаад [vercel.com](https://vercel.com)-д **Add New → Project**-оор импортлоно.
2. Project → **Storage** → **Neon** (Postgres) холбоно. `DATABASE_URL`, `DATABASE_URL_UNPOOLED` өөрөө нэмэгдэнэ.
3. Project → **Storage** → **Blob** store үүсгэнэ. `BLOB_READ_WRITE_TOKEN` өөрөө нэмэгдэнэ.
4. Project → **Settings → Environment Variables**-д `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (жишээ нь `https://brothers.vercel.app`), `QPAY_*`-ийг нэмнэ.
5. Deploy хийнэ. `vercel-build` скрипт migration-ыг өөрөө ажиллуулна.
6. Жишээ бараа ба админыг нэг удаа локал компьютероос оруулна: `.env`-д Neon-ий хаягуудыг бичээд `npm run setup`.

Анхаарах:

- Vercel функц рүү ирэх хүсэлт 4.5 MB-аас ихгүй тул зураг 4 MB хүртэл байна.
- Дууссан захиалга 3 сарын дараа устах цэвэрлэгээ (`src/server/cleanup.ts`) сервер асах бүрт ажиллана. Vercel дээр энэ нь функц шинээр асах үед болно.
- Neon-ий **Backup / Restore** (point-in-time) ашиглан өгөгдлөө хамгаална.

VPS дээр байршуулж болно: `npm ci`, `npm run setup`, `npm run build`, `pm2 start npm --name brothers -- start`. Прокси нь `X-Forwarded-For`-ийг хэрэглэгчийн жинхэнэ IP-гаар дарж бичдэг байх ёстой (Nginx: `proxy_set_header X-Forwarded-For $remote_addr;`), `client_max_body_size 10m;` тавина. `BLOB_READ_WRITE_TOKEN` хоосон бол зураг `storage/uploads`-д хадгалагдах тул түүнийг нөөцөлнө.

## 7. Өгөгдлийн сан

Prisma + PostgreSQL. Холболт: `src/lib/db.ts` (апп, pooled хаяг), `prisma.config.ts` (migration, шууд хаяг). Схем өөрчилсний дараа `npm run db:migrate -- --name tailbar` ажиллуулна.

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
