/**
 * Галигаар, үсгийн алдаатай эсвэл өөр үгээр бичсэн хайлтыг таадаг.
 * Кирилл, латин хоёр бичгийг нэг «дуудлагын түлхүүр» болгож харьцуулна:
 *   пүүз, puuz, pvvz, pуuz  →  puz      худи, hudi, khudi, xudi  →  hudi
 */

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "iu", ж: "j", з: "z", и: "i", й: "i", к: "k", л: "l", м: "m", н: "n",
  о: "u", ө: "u", п: "p", р: "r", с: "s", т: "t", у: "u", ү: "u", ф: "f", х: "h", ц: "c", ч: "q", ш: "w", щ: "w",
  ъ: "", ы: "i", ь: "", э: "e", ю: "iu", я: "ia",
};

export function phonetic(word: string) {
  const latin = word
    .toLowerCase()
    .replace(/[a-zöüß]+/g, (w) =>
      w
        // v-г ү-ийн оронд бичсэн үе: pvvz, hvn, ovol биш
        .replace(/v+/g, (m, i: number) => (m.length > 1 || (!/[aeiouöü]/.test(w[i - 1] ?? "") && !/[aeiouöü]/.test(w[i + 1] ?? "")) ? "u" : "v"))
        .replace(/kh|x/g, "h")
        .replace(/ch/g, "q")
        .replace(/sch|sh/g, "w")
        .replace(/ts|tz|c(?!k)/g, "c")
        .replace(/ck/g, "k")
        .replace(/zh/g, "j")
        .replace(/ph/g, "f")
        .replace(/y/g, "i")
        .replace(/[oöü]/g, "u"),
    )
    .replace(/[а-яёөү]/g, (c) => CYRILLIC[c] ?? "");
  return latin.replace(/(.)\1+/g, (m, c: string) => (/\d/.test(c) ? m : c));
}

const skeleton = (key: string) => key[0] + key.slice(1).replace(/[aeiu]/g, "");

/** Үсэг дутуу, илүү, солигдсон, байр нь зөрсөн алдааг тоолно (limit-ээс хэтэрвэл зогсоно) */
function distance(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], prev2[j - 2] + 1);
    }
    if (Math.min(...row) > limit) return limit + 1;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

/** 0 = таараагүй, 1 = яг таарсан */
function similarity(query: string, token: string) {
  if (query === token) return 1;
  if (/\d/.test(query) || /\d/.test(token) || query.length < 2) return 0;
  if (token.startsWith(query)) return 0.75 + 0.2 * (query.length / token.length);
  // Нөхцөл залгасан: пүүзнүүд, малгайгаа
  if (token.length >= 3 && query.startsWith(token) && query.length - token.length <= 5) return 0.8;
  if (query.length >= 4 && token.includes(query)) return 0.65;
  const limit = query.length >= 7 ? 2 : query.length >= 4 ? 1 : 0;
  if (limit && token.length >= 3) {
    const d = Math.min(distance(query, token, limit), token.length > query.length ? distance(query, token.slice(0, query.length), limit) + 0.5 : Infinity);
    // Эхний үсэг нь зөрвөл өөр үг байх магадлал өндөр
    if (d <= limit) return 0.7 - d * 0.1 - (query[0] === token[0] ? 0 : 0.15);
  }
  // Эгшиг орхисон эсвэл сольсон бичлэг: mlgai, ftbolk, хидү
  const [q, t] = [skeleton(query), skeleton(token)];
  if (q === t && q.length === 2 && query.length === 4 && token.length === 4) return 0.5;
  if (q.length >= 3 && (q === t || (q.length >= 4 && t.startsWith(q)))) return 0.5;
  return 0;
}

/** Хүмүүсийн түгээмэл хэрэглэдэг өөр нэр → каталогт байдаг үг */
const SYNONYMS: [string[], string[]][] = [
  [["гутал", "кет", "кед", "ботинк", "shoe", "shoes", "sneaker", "sneakers", "boots", "krossovk", "кроссовк"], ["пүүз"]],
  [["hoodie", "hoody", "hoodies", "юүдэнтэй", "толстовк"], ["худи"]],
  [["sweatshirt", "sweater", "свитер", "свитэр", "jumper"], ["свитшот"]],
  [["tshirt", "shirt", "tee", "подволк", "подволка"], ["футболк", "цамц"]],
  [["куртик", "куртка", "jacket", "coat", "пальто", "хүрэм", "дээл"], ["пуховик", "бомбер", "гадуур"]],
  [["puffer", "пуховка"], ["пуховик"]],
  [["pants", "trousers", "шалбуур", "брюк", "штан"], ["өмд"]],
  [["jeans", "jean", "denim", "жийнс", "жинсэн"], ["жинс"]],
  [["sweatpants", "спортын", "трико"], ["жоггер"]],
  [["cap", "hat", "кепк", "кепка", "beanie", "бүрх", "bucket"], ["малгай"]],
  [["bag", "сумк", "сумка"], ["цүнх", "үүргэвч"]],
  [["backpack", "рюкзак"], ["үүргэвч"]],
  [["shorts", "богино"], ["шорт"]],
  [["vest", "безрукавк", "жилет"], ["хантааз"]],
  [["belt", "ремень"], ["бүс"]],
  [["scarf", "шарф"], ["ороолт"]],
  [["wallet", "кошелек", "хэтэвч"], ["түрийвч"]],
  [["tank", "майк"], ["майка"]],
  [["sock", "socks", "носк"], ["оймс"]],
  [["glasses", "sunglasses", "очки", "нүдний"], ["шил"]],
  [["accessory", "accessories"], ["аксессуар"]],
  [["black"], ["хар"]], [["white"], ["цагаан"]], [["blue", "цэнхэр"], ["хөх"]], [["grey", "gray"], ["саарал"]], [["green"], ["ногоон"]], [["khaki", "beige"], ["хаки", "шаргал"]], [["brown"], ["бор"]], [["burgundy", "red", "улаан"], ["хүрэн"]],
  [["running", "спорт", "sport"], ["гүйлтийн"]],
];
const SYNONYM_KEYS = new Map<string, string[]>();
for (const [from, to] of SYNONYMS) for (const f of from) SYNONYM_KEYS.set(phonetic(f), to.map(phonetic));

/** Утга нэмдэггүй үгс: «хар пүүз байна уу», «hudi avii» */
const STOP = new Set(["байна", "бна", "уу", "юу", "вэ", "авъя", "авах", "авмаар", "гоё", "надад", "хэрэгтэй", "эрэгтэй", "үнэ", "хэд", "ямар", "the", "for", "men", "mens"].map(phonetic));

const words = (text: string) => text.toLowerCase().replace(/t-shirt/g, "tshirt").match(/[a-zöüа-яёөү0-9]+/g) ?? [];

export type SearchDoc = { id: string; name: string; category: string; colors: string[]; sizes: string[]; text: string };
/** understood: «hudi har» гэж бичсэнийг каталогийн ямар үгээр ойлгосон («худи хар»); өөрчлөөгүй бол null */
export type SearchResult = { ids: string[]; understood: string | null };

// Кирилл гар дээр бичих гээд хэлээ солиогүй үе: «he;n» → «худи»
const LATIN_KEYS = "qwertyuiop[]asdfghjkl;'zxcvbnm,./";
const MONGOLIAN_KEYS = "фцужэнгшүзкъйыбөахролдпячёсмитьвю";
const switchLayout = (s: string) => [...s.toLowerCase()].map((c) => MONGOLIAN_KEYS[LATIN_KEYS.indexOf(c)] ?? c).join("");

export function fuzzySearch(docs: SearchDoc[], query: string): SearchResult {
  // Үсгийн дунд ; [ ] байвал гарын хэл солигдоогүй гэдэг нь бараг тодорхой
  if (/[a-z][;[\]]|[;[\]][a-z]|^'[a-z]/i.test(query)) {
    const switched = rank(docs, switchLayout(query));
    if (switched.ids.length) return switched;
  }
  const result = rank(docs, query);
  return result.ids.length || /[а-яёөү]/i.test(query) ? result : rank(docs, switchLayout(query));
}

/** Бүх үгэнд нь таарсан барааг оноогоор эрэмбэлнэ; тийм бараа байхгүй бол хамгийн олон үгэнд таарснаа буцаана */
function rank(docs: SearchDoc[], query: string): SearchResult {
  const all = words(query).map((raw) => ({ raw, key: phonetic(raw) })).filter((w) => w.key).slice(0, 8);
  const meaningful = all.filter((w) => !STOP.has(w.key));
  const terms = meaningful.length ? meaningful : all;
  if (!terms.length) return { ids: [], understood: null };

  const variants = terms.map(({ raw, key: t }) => [
    { key: t, weight: 1 },
    // Латин c нь ц эсвэл к хоёрын аль нь ч байж болно: cunh, cargo
    ...(/c(?!h)/.test(raw) ? [{ key: phonetic(raw.replace(/c(?!h)/g, "k")), weight: 0.9 }] : []),
    ...(SYNONYM_KEYS.get(t) ?? []).map((key) => ({ key, weight: 0.95 })),
  ]);
  const scored = docs.map((doc) => {
    const fields: [string[], number][] = [
      [words(doc.name), 3],
      [words(doc.category), 1.6],
      [doc.colors.flatMap(words), 1.5],
      [doc.sizes.flatMap(words), 1.5],
      [words(doc.text), 0.6],
    ];
    const keyed = fields.map(([w, weight]) => [w.map((raw) => ({ raw, key: phonetic(raw) })).filter((x) => x.key), weight] as const);
    let matched = 0;
    let score = 0;
    const tokensHit: string[] = [];
    for (const options of variants) {
      let best = 0;
      let bestToken = "";
      for (const { key, weight: w } of options)
        for (const [tokens, weight] of keyed)
          for (const token of tokens) {
            const s = similarity(key, token.key);
            // Тайлбар дотроос зөвхөн бараг яг таарсныг авна: эс бөгөөс санамсаргүй бараа орж ирнэ
            if (weight < 1 && s < 0.8) continue;
            if (s * w * weight > best) {
              best = s * w * weight;
              bestToken = token.raw;
            }
          }
      if (best > 0) {
        matched++;
        tokensHit.push(bestToken);
      }
      score += best;
    }
    return { id: doc.id, score, matched, tokensHit };
  });
  const most = Math.max(...scored.map((s) => s.matched), 0);
  if (!most) return { ids: [], understood: null };
  const hits = scored.filter((s) => s.matched === most).sort((a, b) => b.score - a.score);
  // Сайн таарсан зүйл байвал түүнээс хамаагүй сул таамгуудыг хасна
  const understood = [...new Set(hits[0].tokensHit)].join(" ");
  return {
    ids: hits.filter((h) => h.score >= hits[0].score * 0.3).map((h) => h.id),
    understood: understood === terms.map((t) => t.raw).join(" ") ? null : understood,
  };
}
