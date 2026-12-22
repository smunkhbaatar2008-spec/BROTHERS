/**
 * Дэлгүүрийн тохиргоо. «ТҮР» гэсэн утгуудыг өөрийн мэдээллээр солино уу.
 */
export const SHOP = {
  name: "BROTHERS",
  tagline: "Эрэгтэй хувцас, пүүз, аксессуар",
  description: "BROTHERS: залууст зориулсан эрэгтэй хувцас, пүүз, аксессуарын онлайн дэлгүүр. Улаанбаатар болон 21 аймагт хүргэнэ.",

  // ТҮР: доорх холбоо барих мэдээллийг солих
  phone: "0000-0000",
  email: "info@brothers.example",
  address: "Улаанбаатар хот, Сүхбаатар дүүрэг (түр хаяг)",
  hours: "Өдөр бүр 10:00–20:00",
  socials: [
    { name: "Facebook", url: "https://www.facebook.com/" },
    { name: "Instagram", url: "https://www.instagram.com/" },
  ],

  // ТҮР: isPlaceholder-ийг false болгох хүртэл «бүү шилжүүлээрэй» анхааруулга харагдана
  bank: {
    isPlaceholder: true,
    bankName: "Банкны нэр",
    accountNumber: "0000000000",
    accountName: "BROTHERS",
  },
} as const;

/** Бараа захиалгаар ирдэг: захиалснаас хойш хэд хоногт хүрэх вэ. Сайтын бүх сануулга эндээс уншина. */
export const LEAD_DAYS = { min: 7, max: 21 } as const;
const LEAD_TEXT = `${LEAD_DAYS.min}–${LEAD_DAYS.max} хоног`;

/** Хүргэлтийн сонголт. Үнийг зөвхөн сервер тооцно. */
export const DELIVERY = {
  UB: { label: "Улаанбаатар хот дотор", time: LEAD_TEXT, fee: 6000, freeFrom: 200000 },
  RURAL: { label: "Орон нутаг руу унаагаар", time: LEAD_TEXT, fee: 12000, freeFrom: null },
} as const;

export const RETURN_DAYS = 14;
/** Нэг хуудсанд гарах барааны тоо: 2, 3, 5 баганад тэгш хуваагдана */
export const PAGE_SIZE = 30;
/** Дууссан (хүлээлгэн өгсөн, цуцалсан) захиалгын түүхийг хадгалах хугацаа: 3 сар */
export const ORDER_KEEP_DAYS = 92;
/** Нэг хувилбараас нэг захиалгад авах дээд тоо */
export const MAX_QTY = 10;

