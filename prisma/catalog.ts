/** Жишээ каталог. Seed болон зураг үүсгэгч хоёр хоёулаа эндээс уншина. */

export const COLORS = {
  Хар: "#17181b",
  Цагаан: "#f4f4f2",
  Хөх: "#2340ff",
  Саарал: "#9a9da3",
  "Хар хөх": "#1d2740",
  Ногоон: "#4b5340",
  Хаки: "#a8977a",
  Жинс: "#4a6488",
  Бор: "#5c4532",
  Шаргал: "#d9c8a9",
  "Улаан хүрэн": "#6b1f2e",
  "Цайвар хөх": "#9fb9db",
  "Хар саарал": "#46494f",
} as const;

export type ColorName = keyof typeof COLORS;

export type Art =
  | "tee" | "teePrint" | "hoodie" | "crew" | "polo" | "overshirt" | "bomber" | "puffer"
  | "cargo" | "jeans" | "jogger" | "low" | "high" | "runner"
  | "longTee" | "zip" | "shirt" | "knit" | "vest" | "wind" | "denimJacket" | "tank" | "track"
  | "chino" | "trackPants" | "shorts" | "jeanShorts" | "cargoShorts" | "sportShorts"
  | "bucket" | "tote" | "duffel" | "beltbag" | "belt" | "scarf" | "wallet"
  | "cap" | "beanie" | "backpack" | "crossbody" | "sunglasses" | "socks";

/** Зураг зурагчид өгөх чимэглэл */
export type Design = {
  pattern?: "stripes" | "wide" | "block" | "half" | "chest" | "check" | "camo" | "dots" | "diag";
  print?: string;
  /** Ханцуй (малгайд саравч) нь өөр өнгөтэй */
  sleeve?: boolean;
  side?: boolean;
  /** Лого байхгүй */
  bare?: boolean;
  fit?: number;
  rip?: boolean;
  wash?: boolean;
  mark?: "stripes" | "wave" | "bar" | "cross" | "none";
  sole?: string;
  panel?: boolean;
  pom?: boolean;
  lens?: "round";
  tint?: [string, string];
  /** Хоёр дахь өнгийг сонгох дугаар */
  tone?: number;
};

export const CATEGORIES = [
  { slug: "futbolk", name: "Футболк", description: "Богино, урт ханцуйт футболк", cover: ["ah-duu-printtei-futbolk", "Хар"] },
  { slug: "hudi", name: "Худи, свитшот", description: "Худи, цахилгаантай худи, свитшот", cover: ["zuzaan-daavuun-hudi", "Хар"] },
  { slug: "gaduur-huvtsas", name: "Гадуур хувцас", description: "Бомбер, пуховик, хантааз, салхивч", cover: ["uvliin-puhovik", "Хөх"] },
  { slug: "umd", name: "Өмд", description: "Карго, чино, жоггер", cover: ["kargo-umd", "Хаки"] },
  { slug: "puuz", name: "Пүүз", description: "Өдөр тутмын ба гүйлтийн пүүз", cover: ["court-arisan-puuz", "Цагаан"] },
  { slug: "jins", name: "Жинс", description: "Жинсэн өмд, куртик, цамц", cover: ["shuluun-jins", "Жинс"] },
  { slug: "tsamts", name: "Цамц, поло", description: "Поло, товчтой ба сүлжмэл цамц", cover: ["suljmel-polo", "Хар"] },
  { slug: "sport", name: "Спорт", description: "Майка, шорт, спорт куртик, өмд", cover: ["hajuu-zurvastai-sport-kurtik", ""] },
  { slug: "short", name: "Шорт", description: "Шорт, карго шорт, жинсэн шорт", cover: ["suuri-kargo-short", ""] },
  { slug: "malgai", name: "Малгай", description: "Саравчтай, сүлжмэл, панам малгай", cover: ["saravchtai-malgai", "Хөх"] },
  { slug: "tsunh", name: "Цүнх", description: "Үүргэвч, мөрний, бүсний, спорт цүнх", cover: ["udur-tutmiin-uurgevch", "Хар"] },
  { slug: "aksessuar", name: "Аксессуар", description: "Нарны шил, бүс, ороолт, түрийвч, оймс", cover: ["narnii-shil", "Хар"] },
] as const;
export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const TOP = ["S", "M", "L", "XL"];
export const BOTTOM = ["30", "32", "34", "36"];
export const SHOE = ["40", "41", "42", "43", "44"];
export const ONE = ["Нэг размер"];

export type CatalogItem = {
  slug: string;
  name: string;
  art: Art;
  category: CategorySlug;
  price: number;
  salePrice?: number;
  colors: ColorName[];
  sizes: string[];
  material: string;
  description: string;
  design?: Design;
};

export const PRODUCTS: CatalogItem[] = [
  { slug: "ah-duu-printtei-futbolk", name: "«Ах дүү» принттэй футболк", art: "teePrint", category: "futbolk", price: 69000, colors: ["Цагаан", "Хар"], sizes: TOP,
    material: "100% хөвөн, 240 г/м²", description: "Нуруун дээрээ сүлжилдсэн хоёр холбоосны том принттэй, чөлөөтэй эсгүүртэй футболк. Урд талдаа жижиг тэмдэгтэй." },
  { slug: "suuri-oversaiz-futbolk", name: "Суурь оверсайз футболк", art: "tee", category: "futbolk", price: 59000, colors: ["Хар", "Цагаан", "Хөх"], sizes: TOP,
    material: "100% хөвөн, 240 г/м²", description: "Мөр нь унжсан, бие нь шулуун эсгүүртэй өдөр тутмын футболк. Зузаан даавуу нь хэлбэрээ барьдаг." },
  { slug: "zuzaan-daavuun-hudi", name: "Зузаан даавуун худи", art: "hoodie", category: "hudi", price: 149000, salePrice: 119000, colors: ["Хар", "Саарал"], sizes: TOP,
    material: "80% хөвөн, 20% полиэстер, 420 г/м²", description: "Хоёр давхар малгайтай, дотроо зөөлөн ноостой зузаан худи. Намар, хаврын улиралд дангаар нь, өвөл дотуур өмсөхөд тохиромжтой." },
  { slug: "dugui-zahtai-svitshot", name: "Дугуй захтай свитшот", art: "crew", category: "hudi", price: 129000, colors: ["Хар хөх", "Саарал"], sizes: TOP,
    material: "85% хөвөн, 15% полиэстер, 380 г/м²", description: "Зах, ханцуй, хормой нь нягт резинтэй свитшот. Цамцан дээгүүр давхарлахад эвтэйхэн." },
  { slug: "suljmel-polo", name: "Сүлжмэл поло", art: "polo", category: "tsamts", price: 99000, colors: ["Хар", "Цагаан"], sizes: TOP,
    material: "60% хөвөн, 40% вискоз", description: "Зөөлөн сүлжмэл захтай поло. Ажилд ч, амралтын өдөр ч зохино." },
  { slug: "halaastai-gaduur-tsamts", name: "Халаастай гадуур цамц", art: "overshirt", category: "gaduur-huvtsas", price: 159000, salePrice: 127000, colors: ["Ногоон", "Хар"], sizes: TOP,
    material: "100% хөвөн твил, 320 г/м²", description: "Цээжиндээ хоёр халаастай, бат бөх твил даавуун гадуур цамц. Нимгэн куртик шиг ашиглаж болно." },
  { slug: "neilon-bomber", name: "Нейлон бомбер", art: "bomber", category: "gaduur-huvtsas", price: 259000, colors: ["Хар", "Ногоон"], sizes: TOP,
    material: "Гадна: нейлон. Доторлогоо: полиэстер", description: "Салхи нэвтрүүлдэггүй нейлон гадартай, резин захтай сонгодог бомбер." },
  { slug: "uvliin-puhovik", name: "Өвлийн пуховик", art: "puffer", category: "gaduur-huvtsas", price: 389000, salePrice: 319000, colors: ["Хөх", "Хар"], sizes: TOP,
    material: "Гадна: нейлон. Дүүргэгч: нийлэг хөвсгөр", description: "Өндөр захтай, том хавтастай зузаан пуховик. Хүйтэн салхинаас сайн хамгаална." },
  { slug: "kargo-umd", name: "Карго өмд", art: "cargo", category: "umd", price: 139000, colors: ["Хаки", "Хар"], sizes: BOTTOM,
    material: "98% хөвөн, 2% эластан", description: "Хажуудаа багтаамжтай халаастай, шулуун эсгүүртэй карго өмд." },
  { slug: "shuluun-jins", name: "Шулуун жинс", art: "jeans", category: "jins", price: 149000, colors: ["Жинс", "Хар"], sizes: BOTTOM,
    material: "100% хөвөн деним, 13.5 oz", description: "Өмсөх тусам биед тааран зөөлөрдөг, шулуун эсгүүртэй деним өмд." },
  { slug: "jogger-umd", name: "Жоггер өмд", art: "jogger", category: "umd", price: 99000, salePrice: 79000, colors: ["Саарал", "Хар"], sizes: BOTTOM,
    material: "80% хөвөн, 20% полиэстер", description: "Резин бүс, шагайтай, зөөлөн доторлогоотой жоггер. Зузаан даавуун худитай иж бүрдэл болно." },
  { slug: "court-arisan-puuz", name: "Court арьсан пүүз", art: "low", category: "puuz", price: 229000, colors: ["Цагаан", "Хар"], sizes: SHOE,
    material: "Гадар: арьс. Ул: резин", description: "Цэвэр хэлбэртэй, намхан түрийтэй арьсан пүүз. Хажуудаа хоёр зураастай." },
  { slug: "high-undur-puuz", name: "High өндөр түрийтэй пүүз", art: "high", category: "puuz", price: 249000, colors: ["Хар", "Хөх"], sizes: SHOE,
    material: "Гадар: арьс, канвас. Ул: резин", description: "Шагайг сайн тогтоодог, зөөлөвчтэй өндөр түрийтэй пүүз." },
  { slug: "runner-guiltiin-puuz", name: "Runner гүйлтийн пүүз", art: "runner", category: "puuz", price: 279000, salePrice: 219000, colors: ["Саарал", "Хар"], sizes: SHOE,
    material: "Гадар: торон даавуу. Ул: EVA хөөс", description: "Хөнгөн, агаар сайн нэвтрүүлдэг торон гадартай, зузаан хөөсөн ултай гүйлтийн пүүз." },
  { slug: "saravchtai-malgai", name: "Саравчтай малгай", art: "cap", category: "malgai", price: 45000, colors: ["Хөх", "Хар", "Цагаан"], sizes: ONE,
    material: "100% хөвөн твил", description: "Ардаа тохируулгатай, зургаан хавтаст саравчтай малгай." },
  { slug: "suljmel-malgai", name: "Сүлжмэл малгай", art: "beanie", category: "malgai", price: 39000, colors: ["Саарал", "Хар"], sizes: ONE,
    material: "50% ноос, 50% акрил", description: "Өргөн эмжээртэй, дулаан сүлжмэл малгай." },
  { slug: "udur-tutmiin-uurgevch", name: "Өдөр тутмын үүргэвч", art: "backpack", category: "tsunh", price: 169000, colors: ["Хар", "Ногоон"], sizes: ONE,
    material: "Ус тэсвэрлэх полиэстер, 22 л", description: "15.6 инчийн зөөврийн компьютер багтах тасалгаатай, 22 литрийн үүргэвч." },
  { slug: "murnii-tsunh", name: "Мөрний цүнх", art: "crossbody", category: "tsunh", price: 89000, salePrice: 69000, colors: ["Хар", "Хаки"], sizes: ONE,
    material: "Нейлон", description: "Утас, түрийвч, түлхүүр багтах авсаархан мөрний цүнх." },
  { slug: "narnii-shil", name: "Нарны шил", art: "sunglasses", category: "aksessuar", price: 79000, colors: ["Хар"], sizes: ONE,
    material: "Ацетат хүрээ, UV400 линз", description: "Өргөн ацетат хүрээтэй, UV400 хамгаалалттай нарны шил." },
  { slug: "oims-3-hos", name: "Оймс, 3 хос", art: "socks", category: "aksessuar", price: 29000, colors: ["Цагаан", "Хар"], sizes: ["39–42", "43–46"],
    material: "78% хөвөн, 20% полиамид, 2% эластан", description: "Өсгий, хуруундаа зузаалсан өдөр тутмын оймс. Нэг багцад 3 хос." },
];

const COLOR_SLUG: Record<ColorName, string> = {
  Хар: "har", Цагаан: "tsagaan", Хөх: "huh", Саарал: "saaral", "Хар хөх": "har-huh", Ногоон: "nogoon", Хаки: "haki", Жинс: "jins",
  Бор: "bor", Шаргал: "shargal", "Улаан хүрэн": "ulaan-huren", "Цайвар хөх": "tsaivar-huh", "Хар саарал": "har-saaral",
};

export type View = "1" | "2" | "3";

/** Арын тал нь урдтайгаа адил зүйлд 2 дахь зураг нь ойрын зураг. Нэмэлт бараанд дискний зай хэмнэж хоёр зураг л үүсгэнэ */
export const viewsOf = (p: Pick<CatalogItem, "art" | "design">): View[] => (p.design || p.art === "beanie" || p.art === "socks" ? ["1", "2"] : ["1", "2", "3"]);

export const imageUrl = (slug: string, color: ColorName, view: View) =>
  `/images/products/${slug}-${COLOR_SLUG[color]}-${view}.webp`;
