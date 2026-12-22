/**
 * Нэмэлт 280 жишээ бараа. Төрөл (FAMILIES) бүрийг загвартай (STYLES) хослуулж үүсгэнэ.
 * Жинхэнэ бараагаа оруулсны дараа админаас устгаж эсвэл засаж болно.
 */
import { slugify } from "../src/lib/format";
import { ONE, SHOE, TOP, BOTTOM, type Art, type CatalogItem, type CategorySlug, type ColorName, type Design } from "./catalog";

type Style = [adjective: string, sentence: string, design: Design];

const STYLES = {
  plain: ["Суурь", "Чимэглэлгүй, юутай ч зохицох загвар.", { bare: true }],
  stripe: ["Судалтай", "Нарийн хөндлөн судалтай.", { pattern: "stripes" }],
  wide: ["Өргөн судалтай", "Өргөн судал нь холоос ялгарна.", { pattern: "wide" }],
  block: ["Хоёр өнгийн", "Хоёр өнгийг хөндлөн залгасан эсгүүртэй.", { pattern: "block" }],
  half: ["Хагас өнгөт", "Баруун, зүүн тал нь өөр өөр өнгөтэй.", { pattern: "half" }],
  sleeve: ["Өнгөт ханцуйтай", "Ханцуй нь их биеэсээ өөр өнгөтэй.", { sleeve: true }],
  chest: ["Зурвастай", "Дундуураа тод зурвастай.", { pattern: "chest" }],
  check: ["Дөрвөлжин хээтэй", "Сонгодог дөрвөлжин хээтэй.", { pattern: "check" }],
  camo: ["Цэрэг хээтэй", "Өөрийнх нь өнгөний цайвар, бараан толботой хээтэй.", { pattern: "camo" }],
  dots: ["Цэгэн хээтэй", "Жижиг цэгэн хээтэй.", { pattern: "dots" }],
  diag: ["Ташуу зурвастай", "Ташуу татсан өргөн зурвастай.", { pattern: "diag" }],
  side: ["Хажуу зурвастай", "Хажуугаараа хос зурвастай.", { side: true }],
  n19: ["«19» тоотой", "Урдаа том «19» тоотой.", { print: "19" }],
  n07: ["«07» тоотой", "Урдаа том «07» тоотой.", { print: "07" }],
  word: ["Бичээстэй", "Урдаа BROTHERS бичээстэй.", { print: "word" }],
  box: ["Хүрээтэй бичээстэй", "BROTHERS бичээс нь өнгөт хүрээн дотор.", { print: "box" }],
  links: ["Холбоос зурагтай", "Сүлжилдсэн хоёр холбоосны том зурагтай.", { print: "links" }],
  circle: ["Нарны зурагтай", "Зүсэгдсэн нарны дүрстэй.", { print: "circle" }],
  mount: ["Уулын зурагтай", "Уулсын энгийн дүрстэй.", { print: "mount" }],
  lines: ["Долгион зурагтай", "Долгиолсон зураасан зурагтай.", { print: "lines" }],
  ub: ["«УБ» бичээстэй", "Урдаа том «УБ» бичээстэй.", { print: "УБ" }],
  slim: ["Нарийн", "Хөлдөө ойр, нарийн эсгүүртэй.", { bare: true, fit: 0.88 }],
  loose: ["Өргөн", "Чөлөөтэй, өргөн эсгүүртэй.", { bare: true, fit: 1.14 }],
  rip: ["Урагдмал", "Өвдөг хавьдаа урагдмал чимэгтэй.", { bare: true, rip: true }],
  wash: ["Угаалгатай", "Гуяндаа цайруулсан угаалгатай.", { bare: true, wash: true }],
  clean: ["Цэвэр загварын", "Хажуудаа чимэглэлгүй.", { mark: "none" }],
  wave: ["Долгион зураастай", "Хажуудаа долгион зураастай.", { mark: "wave" }],
  bar: ["Нэг зурвастай", "Хажуудаа нэг өргөн зурвастай.", { mark: "bar" }],
  cross: ["Загалмай зураастай", "Хажуудаа огтлолцсон хоёр зураастай.", { mark: "cross" }],
  gum: ["Бор ултай", "Бор резин ултай.", { sole: "#a8754a", mark: "stripes" }],
  blackSole: ["Хар ултай", "Бүхэлдээ хар ултай.", { sole: "#202125", mark: "none" }],
  blueSole: ["Хөх ултай", "Тод хөх ултай.", { sole: "#2340ff", mark: "bar" }],
  tone: ["Хос өнгийн", "Өсгий, хоншоор нь өөр өнгөтэй.", { panel: true, mark: "none" }],
  letter: ["«B» үсэгтэй", "Урдаа том «B» үсэгтэй.", { print: "B" }],
  brim: ["Хос өнгөт", "Саравч нь их биеэсээ өөр өнгөтэй.", { sleeve: true, bare: true }],
  pom: ["Бөмбөгтэй", "Оройдоо зөөлөн бөмбөгтэй.", { pom: true }],
  pomStripe: ["Бөмбөгтэй судалтай", "Оройдоо бөмбөгтэй, судалтай.", { pom: true, pattern: "wide" }],
  roundSmoke: ["Дугуй бараан", "Нимгэн дугуй хүрээтэй, бараан линзтэй.", { lens: "round", tint: ["#0b0c10", "#44474f"] }],
  roundAmber: ["Дугуй шар", "Нимгэн дугуй хүрээтэй, шаргал линзтэй.", { lens: "round", tint: ["#5c3410", "#e0a24a"] }],
  roundBlue: ["Дугуй хөх", "Нимгэн дугуй хүрээтэй, хөх линзтэй.", { lens: "round", tint: ["#0a1030", "#4a63ff"] }],
  rectSmoke: ["Өргөн бараан", "Зузаан хүрээтэй, бараан линзтэй.", { tint: ["#0b0c10", "#3c3f47"] }],
  rectAmber: ["Өргөн шар", "Зузаан хүрээтэй, шаргал линзтэй.", { tint: ["#54300f", "#dd9d45"] }],
  rectGrey: ["Өргөн мөнгөлөг", "Зузаан хүрээтэй, мөнгөлөг линзтэй.", { tint: ["#4d525c", "#dfe3ea"] }],
} satisfies Record<string, Style>;
type StyleKey = keyof typeof STYLES;

type Family = { noun: string; art: Art; category: CategorySlug; price: number; sizes: string[]; material: string; text: string; palette: ColorName[]; styles: StyleKey[] };
const F = (category: CategorySlug, noun: string, art: Art, price: number, sizes: string[], material: string, text: string, palette: ColorName[], styles: StyleKey[]): Family => ({ noun, art, category, price, sizes, material, text, palette, styles });

const BASIC: ColorName[] = ["Хар", "Цагаан", "Хөх", "Саарал", "Хар хөх", "Шаргал", "Ногоон", "Улаан хүрэн", "Цайвар хөх", "Хар саарал"];
const WARM: ColorName[] = ["Хар", "Ногоон", "Хар хөх", "Бор", "Хөх", "Хаки", "Хар саарал", "Улаан хүрэн"];
const LEGS: ColorName[] = ["Хар", "Хаки", "Ногоон", "Саарал", "Хар хөх", "Шаргал", "Бор", "Хар саарал"];
const DENIM: ColorName[] = ["Жинс", "Хар", "Цайвар хөх", "Хар саарал"];
const FEET: ColorName[] = ["Цагаан", "Хар", "Саарал", "Хар хөх", "Шаргал", "Хөх", "Ногоон", "Улаан хүрэн"];
const FRAME: ColorName[] = ["Хар", "Бор", "Хар саарал"];

const FAMILIES: Family[] = [
  F("futbolk", "футболк", "tee", 55000, TOP, "100% хөвөн, 220 г/м²", "Өдөр тутмын, чөлөөтэй эсгүүртэй футболк.", BASIC, ["stripe", "wide", "block", "half", "sleeve", "chest", "camo", "dots", "diag", "n19", "n07", "word", "links", "circle", "mount", "box", "lines", "ub"]),
  F("futbolk", "урт ханцуйт футболк", "longTee", 69000, TOP, "100% хөвөн, 240 г/м²", "Дангаар нь ч, давхарлаж ч өмсөх урт ханцуйт.", BASIC, ["plain", "stripe", "block", "sleeve", "chest", "word", "links", "n19"]),
  F("hudi", "худи", "hoodie", 139000, TOP, "80% хөвөн, 20% полиэстер, 400 г/м²", "Хоёр давхар малгайтай, зөөлөн доторлогоотой худи.", BASIC, ["plain", "block", "half", "sleeve", "camo", "n19", "word", "links", "circle", "mount", "ub", "box"]),
  F("hudi", "цахилгаантай худи", "zip", 149000, TOP, "80% хөвөн, 20% полиэстер, 380 г/м²", "Урдаа бүтэн цахилгаантай, хоёр халаастай худи.", WARM, ["plain", "block", "sleeve", "camo", "side"]),
  F("hudi", "свитшот", "crew", 119000, TOP, "85% хөвөн, 15% полиэстер, 360 г/м²", "Резин зах, ханцуйтай дугуй захтай свитшот.", BASIC, ["stripe", "block", "half", "sleeve", "chest", "n07", "word", "links", "mount", "lines", "diag"]),
  F("tsamts", "поло", "polo", 95000, TOP, "95% хөвөн, 5% эластан", "Зөөлөн захтай, гурван товчтой поло.", BASIC, ["plain", "stripe", "wide", "block", "half", "sleeve", "chest", "diag"]),
  F("tsamts", "товчтой цамц", "shirt", 109000, TOP, "100% хөвөн", "Ажилд ч, гадуур ч өмсөх урт ханцуйт цамц.", ["Цагаан", "Цайвар хөх", "Хар", "Шаргал", "Хар хөх", "Ногоон", "Улаан хүрэн"], ["plain", "stripe", "check", "wide", "block", "half", "dots", "camo"]),
  F("tsamts", "сүлжмэл цамц", "knit", 129000, TOP, "50% ноос, 50% акрил", "Дулаан сүлжмэл, дугуй захтай цамц.", ["Хар хөх", "Шаргал", "Саарал", "Бор", "Улаан хүрэн", "Хар", "Ногоон"], ["plain", "stripe", "wide", "block", "chest", "half", "diag", "sleeve"]),
  F("gaduur-huvtsas", "бомбер", "bomber", 249000, TOP, "Гадна: нейлон. Доторлогоо: полиэстер", "Резин захтай, салхинаас хамгаалах бомбер.", WARM, ["plain", "sleeve", "block", "camo", "side", "links"]),
  F("gaduur-huvtsas", "пуховик", "puffer", 349000, TOP, "Гадна: нейлон. Дүүргэгч: нийлэг хөвсгөр", "Өндөр захтай, дулаан өвлийн пуховик.", WARM, ["plain", "block", "half", "sleeve", "camo", "chest"]),
  F("gaduur-huvtsas", "дулаан хантааз", "vest", 189000, TOP, "Гадна: нейлон. Дүүргэгч: нийлэг хөвсгөр", "Худи, цамцан дээгүүр өмсөх ханцуйгүй хантааз.", WARM, ["plain", "block", "half", "camo", "chest"]),
  F("gaduur-huvtsas", "гадуур цамц", "overshirt", 149000, TOP, "100% хөвөн твил", "Хоёр халаастай, зузаан даавуун гадуур цамц.", WARM, ["plain", "check", "block", "camo", "sleeve", "half"]),
  F("gaduur-huvtsas", "салхивч", "wind", 179000, TOP, "100% полиэстер, ус үл нэвтрүүлэх бүрээстэй", "Малгайтай, хөнгөн салхивч.", WARM, ["block", "diag", "sleeve", "half"]),
  F("umd", "карго өмд", "cargo", 135000, BOTTOM, "98% хөвөн, 2% эластан", "Хажуудаа том халаастай өмд.", LEGS, ["plain", "camo", "side", "slim", "loose", "block"]),
  F("umd", "жоггер", "jogger", 95000, BOTTOM, "80% хөвөн, 20% полиэстер", "Резин бүс, шагайтай зөөлөн өмд.", LEGS, ["plain", "side", "block", "camo", "half", "slim"]),
  F("umd", "чино өмд", "chino", 119000, BOTTOM, "97% хөвөн, 3% эластан", "Цамц, пүүзний алинтай ч зохих чино өмд.", LEGS, ["plain", "slim", "loose", "check", "side"]),
  F("umd", "дулаан өмд", "jogger", 125000, BOTTOM, "Гадна: полиэстер. Доторлогоо: флис", "Дотроо флистэй, өвөл өмсөх зузаан өмд.", LEGS, ["plain", "side", "block", "loose", "camo", "half"]),
  F("jins", "жинс", "jeans", 145000, BOTTOM, "99% хөвөн деним, 1% эластан", "Бат бөх деним даавуун өмд.", DENIM, ["slim", "loose", "rip", "wash", "side", "half", "block"]),
  F("jins", "жинсэн куртик", "denimJacket", 189000, TOP, "100% хөвөн деним", "Цээжиндээ хоёр халаастай сонгодог жинсэн куртик.", DENIM, ["plain", "sleeve", "block", "half"]),
  F("jins", "жинсэн цамц", "shirt", 119000, TOP, "100% хөвөн, нимгэн деним", "Нимгэн деним даавуун урт ханцуйт цамц.", DENIM, ["plain", "block", "half"]),
  F("short", "шорт", "shorts", 75000, BOTTOM, "98% хөвөн, 2% эластан", "Өвдөгний дээгүүр урттай зуны шорт.", LEGS, ["plain", "side", "block", "camo", "check"]),
  F("short", "жинсэн шорт", "jeanShorts", 89000, BOTTOM, "100% хөвөн деним", "Деним даавуун, таван халаастай шорт.", DENIM, ["plain", "rip", "wash", "side"]),
  F("short", "карго шорт", "cargoShorts", 95000, BOTTOM, "100% хөвөн твил", "Хажуудаа том халаастай шорт.", LEGS, ["plain", "camo", "block", "side", "half"]),
  F("sport", "спорт майка", "tank", 45000, TOP, "100% полиэстер, хурдан хатдаг", "Хөлс шингээдэг хөнгөн ханцуйгүй майка.", BASIC, ["plain", "stripe", "block", "n19", "n07", "diag", "half"]),
  F("sport", "спорт шорт", "sportShorts", 59000, TOP, "100% полиэстер", "Резин бүстэй, хөнгөн бэлтгэлийн шорт.", BASIC, ["plain", "side", "block", "half", "diag"]),
  F("sport", "спорт куртик", "track", 149000, TOP, "65% полиэстер, 35% хөвөн", "Өндөр захтай, цахилгаантай спорт куртик.", BASIC, ["side", "block", "sleeve", "half"]),
  F("sport", "спорт өмд", "trackPants", 99000, TOP, "65% полиэстер, 35% хөвөн", "Бэлтгэлд ч, гадуур ч өмсөх шулуун өмд.", BASIC, ["side", "block", "half", "camo"]),
  F("puuz", "намхан пүүз", "low", 199000, SHOE, "Гадар: арьс. Ул: резин", "Өдөр тутмын намхан түрийтэй пүүз.", FEET, ["clean", "wave", "bar", "cross", "gum", "blackSole", "blueSole", "tone"]),
  F("puuz", "өндөр пүүз", "high", 229000, SHOE, "Гадар: арьс, канвас. Ул: резин", "Шагайг тогтоох өндөр түрийтэй пүүз.", FEET, ["clean", "wave", "bar", "gum", "blackSole", "blueSole", "tone"]),
  F("puuz", "гүйлтийн пүүз", "runner", 239000, SHOE, "Гадар: торон даавуу. Ул: EVA хөөс", "Зузаан хөөсөн ултай, хөнгөн гүйлтийн пүүз.", FEET, ["clean", "wave", "bar", "cross", "gum", "blackSole", "blueSole", "tone"]),
  F("puuz", "канвас кед", "low", 119000, SHOE, "Гадар: канвас. Ул: резин", "Хөнгөн канвас гадартай зуны кед.", ["Хар", "Цагаан", "Хаки", "Улаан хүрэн", "Цайвар хөх", "Ногоон"], ["clean", "wave", "bar", "cross", "gum", "blackSole", "tone"]),
  F("malgai", "саравчтай малгай", "cap", 42000, ONE, "100% хөвөн твил", "Ардаа тохируулгатай саравчтай малгай.", BASIC, ["plain", "letter", "box", "brim", "half", "camo", "check", "word", "stripe"]),
  F("malgai", "сүлжмэл малгай", "beanie", 36000, ONE, "50% ноос, 50% акрил", "Өргөн эмжээртэй дулаан малгай.", BASIC, ["stripe", "wide", "block", "pom", "pomStripe", "plain"]),
  F("malgai", "панам малгай", "bucket", 45000, ONE, "100% хөвөн", "Нарнаас хамгаалах өргөн хормойтой малгай.", LEGS, ["plain", "camo", "check", "block", "stripe", "dots", "word"]),
  F("tsunh", "үүргэвч", "backpack", 159000, ONE, "Ус тэсвэрлэх полиэстер, 20 л", "Компьютерын тасалгаатай үүргэвч.", WARM, ["plain", "block", "camo", "half", "check", "diag"]),
  F("tsunh", "мөрний цүнх", "crossbody", 79000, ONE, "Нейлон", "Утас, түрийвч багтах мөрний цүнх.", WARM, ["plain", "block", "camo", "half", "stripe"]),
  F("tsunh", "бүсний цүнх", "beltbag", 59000, ONE, "Нейлон", "Бүсэлхийдээ эсвэл цээжээрээ зүүх жижиг цүнх.", WARM, ["plain", "block", "camo", "half"]),
  F("tsunh", "даавуун цүнх", "tote", 39000, ONE, "100% хөвөн канвас", "Хөнгөн, угааж болдог канвас цүнх.", ["Шаргал", "Хар", "Цагаан", "Хар хөх"], ["word", "links", "circle", "stripe"]),
  F("tsunh", "спорт цүнх", "duffel", 149000, ONE, "Ус тэсвэрлэх полиэстер, 35 л", "Заал, аялалд тохирох багтаамжтай цүнх.", WARM, ["plain", "block", "half"]),
  F("aksessuar", "нарны шил", "sunglasses", 69000, ONE, "Ацетат хүрээ, UV400 линз", "UV400 хамгаалалттай нарны шил.", FRAME, ["roundSmoke", "roundAmber", "roundBlue", "rectSmoke", "rectAmber", "rectGrey"]),
  F("aksessuar", "оймс", "socks", 19000, ["39–42", "43–46"], "78% хөвөн, 20% полиамид, 2% эластан", "Өсгий, хуруундаа зузаалсан оймс, 2 хос.", BASIC, ["plain", "stripe", "wide", "block", "dots", "check", "camo"]),
  F("aksessuar", "бүс", "belt", 59000, ["95 см", "105 см", "115 см"], "Жинхэнэ арьс, металл арал", "Өмд, жинсний алинтай ч зүүх арьсан бүс.", ["Хар", "Бор", "Хаки", "Хар саарал"], ["plain", "half", "stripe", "check", "chest"]),
  F("aksessuar", "ороолт", "scarf", 69000, ONE, "60% ноос, 40% акрил", "Захаараа цацагтай, зөөлөн дулаан ороолт.", BASIC, ["plain", "stripe", "wide", "check", "block", "half", "diag"]),
  F("aksessuar", "түрийвч", "wallet", 65000, ONE, "Жинхэнэ арьс", "Найман картын халаастай нугалдаг түрийвч.", ["Хар", "Бор", "Хар хөх", "Хаки", "Ногоон"], ["plain", "half", "block", "stripe", "diag"]),
];

const round = (n: number) => Math.max(1, Math.round(n / 10000)) * 10000 - 1000;

export const MORE_PRODUCTS: CatalogItem[] = FAMILIES.flatMap((f, fi) =>
  f.styles.map((key, si) => {
    const [adjective, sentence, design] = STYLES[key];
    const n = fi * 5 + si;
    const colors = [...new Set([f.palette[(si * 2 + fi) % f.palette.length], f.palette[(si * 2 + fi + 1 + (si % 2)) % f.palette.length]])];
    const price = round(f.price * (1 + ((n * 7) % 5) * 0.05));
    const name = `${adjective} ${f.noun}`;
    return {
      slug: slugify(name), name, art: f.art, category: f.category, price, colors, sizes: f.sizes, material: f.material,
      ...(n % 6 === 2 && price > 40000 ? { salePrice: round(price * 0.8) } : {}),
      description: `${f.text} ${sentence}`,
      // Нэг хээ өөр бараан дээр өөр өнгөөр гарна
      design: { ...design, tone: n % 4 },
    };
  }),
);
