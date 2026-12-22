/**
 * Жишээ барааны зургийг SVG-ээр зурж WebP болгоно (npm run images:generate).
 * Жинхэнэ зурагтай болмогцоо админаас солино, энэ скрипт хэрэггүй болно.
 */
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { COLORS, PRODUCTS, imageUrl, viewsOf, type Art, type Design, type View } from "../prisma/catalog";
import { MORE_PRODUCTS } from "../prisma/catalog-more";

const W = 1000;
const H = 1250;
const BLUE = "#2340ff";
let uid = 0;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
const mix = (a: string, b: string, t: number) => {
  const y = rgb(b);
  return "#" + rgb(a).map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
const isDark = (c: string) => lum(c) < 0.35;
const edge = (c: string) => (isDark(c) ? mix(c, "#000000", 0.55) : mix(c, "#000000", 0.28));
const seam = (c: string) => (isDark(c) ? mix(c, "#ffffff", 0.2) : mix(c, "#000000", 0.2));
const shade = (c: string, t = 0.08) => mix(c, isDark(c) ? "#ffffff" : "#000000", t);
const onColor = (c: string) => (isDark(c) ? "#ffffff" : "#17181b");
const accentOn = (c: string) => (c === BLUE ? "#17181b" : isDark(c) ? "#5a70ff" : BLUE);

/** Яг одоо зурж буй барааны чимэглэл */
let design: Design = {};

/** Чимэглэлийн хоёр дахь өнгө: үндсэн өнгөнөөс хангалттай ялгарахыг нь авна */
function second(c: string) {
  const list = ["#f2f2f0", BLUE, "#17181b", "#9a9da3"];
  const start = design.tone ?? 0;
  const far = (a: string) => a !== c && rgb(a).reduce((sum, v, i) => sum + Math.abs(v - rgb(c)[i]), 0) > 190;
  return [0, 1, 2, 3].map((i) => list[(start + i) % 4]).find(far) ?? onColor(c);
}

/** Даавууны хээ. Эд ангийн хүрээгээр тайрагдана. at: хоёр өнгө залгах өндөр */
function pattern(c: string, at = 560, x0 = 60, x1 = 940, y0 = 130, y1 = 1110) {
  const a = second(c);
  const rows = (step: number, h: number) => Array.from({ length: Math.ceil((y1 - y0) / step) }, (_, i) => `<rect x="${x0}" y="${y0 + i * step}" width="${x1 - x0}" height="${h}" fill="${a}"/>`).join("");
  switch (design.pattern) {
    case "stripes": return rows(52, 16);
    case "wide": return rows(150, 74);
    case "block": return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${at - y0}" fill="${a}"/>`;
    case "half": return `<rect x="500" y="${y0}" width="${x1 - 500}" height="${y1 - y0}" fill="${a}"/>`;
    case "chest": return `<rect x="${x0}" y="${at - 60}" width="${x1 - x0}" height="104" fill="${a}"/><rect x="${x0}" y="${at + 62}" width="${x1 - x0}" height="16" fill="${a}"/>`;
    case "diag": return `<path d="M${x0},${at + 300} L${x1},${at - 260} V${at - 90} L${x0},${at + 470}Z" fill="${a}"/>`;
    case "check": {
      const bands = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");
      return bands(10, (i) => `<rect x="${x0 + i * 92}" y="${y0}" width="40" height="${y1 - y0}" fill="${a}" opacity=".42"/>`) + bands(11, (i) => `<rect x="${x0}" y="${y0 + i * 92}" width="${x1 - x0}" height="40" fill="${a}" opacity=".42"/>`);
    }
    case "dots": return Array.from({ length: 420 }, (_, i) => `<circle cx="${x0 + (i % 20) * 46 + (Math.floor(i / 20) % 2) * 23}" cy="${y0 + 10 + Math.floor(i / 20) * 46}" r="7" fill="${a}"/>`).join("");
    case "camo": {
      let seed = 11;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const tones = [mix(c, "#000000", 0.38), mix(c, "#ffffff", 0.26), mix(c, "#000000", 0.18)];
      return Array.from({ length: 95 }, (_, i) => {
        const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), w = 34 + rnd() * 52, h = 20 + rnd() * 30;
        return `<path d="M${x - w},${y} C${x - w},${y - h * 1.5} ${x - w * 0.1},${y - h * 0.5} ${x + w * 0.4},${y - h} C${x + w * 1.3},${y - h * 0.8} ${x + w * 0.8},${y + h * 0.4} ${x + w * 0.5},${y + h} C${x},${y + h * 0.5} ${x - w * 0.7},${y + h * 1.4} ${x - w},${y}Z" fill="${tones[i % 3]}"/>`;
      }).join("");
    }
    default: return "";
  }
}

const label = (x: number, y: number, size: number, fill: string, text: string, spacing = 4) =>
  `<text x="${x + spacing / 2}" y="${y}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${size}" letter-spacing="${spacing}" fill="${fill}">${text}</text>`;

/** Урд талын том зураг, бичээс. (0,0) нь төв */
function print(c: string, cx: number, cy: number, scale = 1) {
  const ink = onColor(c);
  // Хөх дээр хар бичээс бүдэг тул цагаанаар бичнэ
  const a = design.tone! % 2 && c !== BLUE ? accentOn(c) : ink;
  const art = {
    links: () => links(0, 0, 1.15, ink, accentOn(c)),
    word: () => label(0, 18, 58, a, "BROTHERS", 5) + `<rect x="-190" y="40" width="380" height="8" fill="${accentOn(c)}"/>`,
    box: () => `<rect x="-160" y="-46" width="320" height="92" fill="${accentOn(c)}"/>` + label(0, 16, 44, onColor(accentOn(c)), "BROTHERS", 3),
    circle: () => `<circle r="118" cy="-10" fill="${accentOn(c)}"/>` + [20, 48, 74, 96].map((y, i) => `<rect x="-130" y="${y}" width="260" height="${7 + i * 3}" fill="${c}"/>`).join(""),
    mount: () => `<path d="M-170,90 L-60,-70 L-10,0 L40,-110 L170,90Z" fill="${ink}"/><path d="M40,-110 L4,-32 L34,-50 L52,-26 L84,-42Z M-60,-70 L-88,-30 L-62,-40 L-40,-42Z" fill="${accentOn(c)}"/>`,
    lines: () => [-60, -30, 0, 30, 60].map((y, i) => line(`M-150,${y} C-100,${y - 46} -50,${y + 46} 0,${y} S100,${y - 46} 150,${y}`, i === 2 ? accentOn(c) : ink, 10)).join(""),
  }[design.print!] ?? (() => label(0, 70, 210, a, design.print!, 2));
  return `<g transform="translate(${cx} ${cy}) scale(${scale})">${art()}</g>`;
}

type PieceOpts = { dark?: string[]; light?: string[]; extra?: string; flat?: boolean; vertical?: boolean };

const line = (d: string, c: string, w = 3, extra = "") =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const stitch = (d: string, c: string, w = 2.5) => line(d, c, w, 'stroke-dasharray="9 6"');
const softLine = (d: string, c: string, op: number, w: number) => line(d, c, w, `stroke-opacity="${op}" filter="url(#soft)"`);

/** Нэг эд анги: өнгө, гэрэл сүүдэр, атираа, ирмэг */
function piece(d: string, color: string, o: PieceOpts = {}) {
  const id = `c${uid++}`;
  const dark = isDark(color);
  const hi = dark ? 0.2 : 0.45;
  const lo = dark ? 0.5 : 0.2;
  const gradient = o.flat
    ? ""
    : `<linearGradient id="g${id}" x1="0" y1="0" x2="${o.vertical ? 0 : 1}" y2="${o.vertical ? 1 : 0.18}">
        <stop offset="0" stop-color="#000" stop-opacity="${lo * 0.55}"/><stop offset=".3" stop-color="#fff" stop-opacity="${hi}"/>
        <stop offset=".58" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${lo}"/>
      </linearGradient><path d="${d}" fill="url(#g${id})"/>`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${color}"/>
  <g clip-path="url(#${id})">${gradient}
    ${(o.dark ?? []).map((p) => softLine(p, "#000", dark ? 0.55 : 0.2, 20)).join("")}
    ${(o.light ?? []).map((p) => softLine(p, "#fff", dark ? 0.17 : 0.6, 14)).join("")}
    ${o.extra ?? ""}
    ${softLine(d, "#000", dark ? 0.5 : 0.16, 26)}
  </g>${line(d, edge(color), 2.5)}`;
}

const mirror = (s: string) => `<g transform="translate(${W} 0) scale(-1 1)">${s}</g>`;
const both = (f: () => string) => f() + mirror(f());

/** Сүлжилдсэн хоёр холбоос: брэндийн тэмдэг */
function links(cx: number, cy: number, s: number, a: string, b: string) {
  const ring = (x: number, c: string) => `<rect x="${x}" y="-50" width="150" height="100" rx="50" fill="none" stroke="${c}" stroke-width="25"/>`;
  // a-г хоёр дахь удаа хагасаар нь зурж, нэг огтлолцол дээр дээгүүр гаргана
  return `<g transform="translate(${cx} ${cy}) rotate(-24) scale(${s})">${ring(-110, a)}${ring(-40, b)}<path d="M-35 -50 H-10 A50 50 0 0 1 40 0" fill="none" stroke="${a}" stroke-width="25"/></g>`;
}

const rib = (d: string, color: string, lines: string[]) => piece(d, color, { flat: true, extra: lines.map((l) => line(l, seam(color), 2.5)).join("") });
const ribLines = (x1: number, x2: number, y1: number, y2: number, step = 11) =>
  Array.from({ length: Math.floor((x2 - x1) / step) }, (_, i) => `M${x1 + i * step},${y1} L${x1 + i * step},${y2}`);

const bodyPath = (back: boolean) =>
  `M396,262 C430,${back ? 276 : 302} 570,${back ? 276 : 302} 604,262 L706,304 C722,420 712,700 722,1000 Q500,1026 278,1000 C288,700 278,420 294,304 Z`;
const BODY_FOLDS: PieceOpts = {
  dark: ["M300,470 C380,540 420,600 440,700", "M700,470 C640,560 610,620 590,740", "M330,960 C400,900 470,890 540,930", "M660,820 C640,880 640,930 650,990"],
  light: ["M340,470 C420,560 450,640 460,760", "M640,480 C590,570 570,640 560,780", "M380,980 C440,930 500,920 560,950"],
};

type TopOpts = { sleeve: "short" | "long"; back: boolean; ribbed?: boolean; art?: string; over?: string; quilt?: boolean; bodyOnly?: boolean; knit?: boolean };

function top(c: string, o: TopOpts) {
  const rows = [400, 500, 600, 700, 800, 900];
  const quiltSleeve = rows.map((y) => softLine(`M100,${y + 30} Q210,${y + 70} 330,${y}`, "#000", 0.5, 16) + line(`M100,${y + 30} Q210,${y + 66} 330,${y}`, edge(c), 3)).join("");
  const quiltBody = rows.map((y) => softLine(`M270,${y} Q500,${y + 34} 730,${y}`, "#000", 0.5, 18) + softLine(`M270,${y + 28} Q500,${y + 60} 730,${y + 28}`, "#fff", 0.22, 20) + line(`M270,${y} Q500,${y + 30} 730,${y}`, edge(c), 3)).join("");
  let s0 = design.sleeve ? second(c) : c;
  const fabric = pattern(c);
  // Хагас өнгөтэй үед толин тусгалтай ханцуйг зөв талд нь будна
  const onSleeve = design.pattern === "half" || design.pattern === "diag" ? "" : fabric;
  const knitted = (d: string[]) => (o.knit ? d.map((l) => line(l, seam(c), 4, 'opacity=".45"')).join("") : "");
  const sideLines = design.side ? ["M262,322 C196,400 160,640 142,960", "M286,334 C222,420 186,640 170,960"].map((d) => line(d, second(c), 13)).join("") : "";
  const sleeve = () =>
    o.sleeve === "short"
      ? piece("M306,296 C236,326 176,430 138,572 L268,626 C288,570 302,530 312,470 Z", s0, {
          dark: ["M300,360 C270,430 250,500 240,600"], light: ["M262,350 C220,420 200,500 190,580"], extra: onSleeve + stitch("M145,552 L274,606", seam(s0)),
        })
      : piece("M306,296 C222,326 182,470 158,640 C142,760 130,860 124,962 L238,982 C252,880 282,760 312,620 Z", s0, {
          dark: o.quilt ? [] : ["M298,420 C262,520 240,640 232,760", "M150,820 C190,850 220,840 250,810", "M160,720 C200,760 230,750 262,710"],
          light: o.quilt ? [] : ["M236,400 C200,500 186,640 176,760", "M150,870 C185,890 215,885 240,860"],
          extra: onSleeve + sideLines + (o.quilt ? quiltSleeve : "") + knitted(ribLines(100, 330, 300, 980, 16)),
        }) + (o.ribbed ? rib("M122,950 L240,972 L234,1040 Q176,1044 118,1022 Z", s0, ribLines(126, 240, 950, 1044)) : "");
  function flipped(color: string, f: () => string) {
    const keep = s0;
    s0 = color;
    const out = f();
    s0 = keep;
    return out;
  }
  return (
    (o.bodyOnly ? "" : design.pattern === "half" ? sleeve() + mirror(flipped(second(c), sleeve)) : both(sleeve)) +
    (o.back ? "" : `<path d="M396,262 C430,302 570,302 604,262 C560,238 440,238 396,262Z" fill="${mix(c, "#000000", 0.5)}"/>`) +
    piece(bodyPath(o.back), c, { ...(o.quilt ? {} : BODY_FOLDS), extra: fabric + knitted(ribLines(270, 735, 250, 1030, 16)) + (o.quilt ? quiltBody : "") + (o.art ?? "") }) +
    (o.ribbed ? rib("M280,986 Q500,1014 720,986 L712,1062 Q500,1088 288,1062 Z", c, ribLines(290, 720, 988, 1088)) : stitch("M282,978 Q500,1004 718,978", seam(c))) +
    (o.over ?? "")
  );
}

function neckRib(c: string, back: boolean) {
  const d = back ? "M394,262 C430,282 570,282 606,262" : "M394,260 C426,316 574,316 606,260";
  const butt = 'style="stroke-linecap:butt"';
  return line(d, edge(c), 32, butt) + line(d, shade(c, 0.07), 27, butt);
}

const chestMark = (c: string) => (design.bare || design.pattern || design.print) ? "" : links(612, 420, 0.3, onColor(c), accentOn(c));
const metal = (d: string, w = 7) => line(d, "#6d7076", w + 3) + line(d, "#c9ccd1", w, 'stroke-dasharray="3 3"');
const pull = (x: number, y: number, h: number, c: string = BLUE) => `<rect x="${x}" y="${y}" width="12" height="${h}" rx="5" fill="${c}"/>`;

function hood(c: string, back: boolean) {
  if (design.pattern === "block") c = second(c);
  if (back)
    return piece("M372,290 C350,180 420,120 500,120 C580,120 650,180 628,290 C600,400 560,440 500,446 C440,440 400,400 372,290Z", c, {
      dark: ["M410,300 C440,380 470,410 500,420", "M590,300 C560,380 530,410 500,420"], light: ["M450,170 C430,240 440,320 470,370"], extra: line("M500,120 L500,446", seam(c), 3),
    });
  const cords = [462, 538]
    .map((x, i) => {
      const d = `M${x},384 C${x - 4},440 ${x + 4},500 ${x},${560 - i * 18}`;
      return line(d, edge(c), 11) + line(d, isDark(c) ? "#d9dadd" : "#f7f7f7", 7) + `<rect x="${x - 5}" y="${552 - i * 18}" width="10" height="26" rx="3" fill="#8b8e94"/>`;
    })
    .join("");
  return (
    piece("M362,312 C330,180 410,110 500,110 C590,110 670,180 638,312 C600,372 560,396 500,400 C440,396 400,372 362,312Z", c, { dark: ["M390,300 C380,220 420,160 500,150"], light: ["M600,180 C630,220 625,280 600,330"] }) +
    `<path d="M410,290 C396,200 440,160 500,160 C560,160 604,200 590,290 C560,340 530,356 500,360 C470,356 440,340 410,290Z" fill="${mix(c, "#000000", 0.62)}"/>` +
    piece("M410,290 C440,340 470,356 500,392 C470,402 430,392 380,338 Z", c, { flat: true }) +
    piece("M590,290 C560,340 530,356 500,392 C530,402 570,392 620,338 Z", c, { flat: true }) +
    cords
  );
}

const flapPocket = (c: string, x: number, y: number, w: number, h: number) =>
  piece(`M${x},${y} h${w} v${h - 12} q0,12 -12,12 h${-(w - 24)} q-12,0 -12,-12 Z`, c, { flat: true, extra: stitch(`M${x + 9},${y} v${h - 12} h${w - 18} v${-(h - 12)}`, seam(c)) }) +
  piece(`M${x - 5},${y - 6} h${w + 10} v46 l${-(w / 2 + 5)},20 l${-(w / 2 + 5)},-20 Z`, c, { flat: true }) +
  `<circle cx="${x + w / 2}" cy="${y + 36}" r="7" fill="${seam(c)}" stroke="${edge(c)}" stroke-width="2"/>`;

function pants(c: string, kind: "cargo" | "jeans" | "jogger" | "chino", back: boolean, short = false) {
  const s = kind === "jeans" ? "#c98a45" : seam(c);
  const fabric = pattern(c, short ? 480 : 640);
  const stripes = design.side ? both(() => [0, 24].map((dx) => line(short ? `M${356 + dx},250 C${326 + dx},420 ${306 + dx},580 ${298 + dx},730` : `M${354 + dx},250 C${330 + dx},460 ${318 + dx},740 ${322 + dx},1100`, second(c), 12)).join("")) : "";
  const tears = design.rip ? (short ? [[380, 640]] : [[392, 700], [612, 780]]).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="46" ry="24" fill="#e9eaee" stroke="${edge(c)}" stroke-width="3"/>` + [-12, -2, 8].map((d) => line(`M${x - 44},${y + d} l88,4`, c, 4)).join("")).join("") : "";
  const jog = kind === "jogger";
  const shape = short
    ? "M350,240 L650,240 C684,390 706,550 716,720 L532,732 C528,640 514,590 500,540 C486,590 472,640 468,732 L284,720 C294,550 316,390 350,240Z"
    : jog
    ? "M346,240 L654,240 C682,420 692,680 662,1010 L552,1020 C548,830 524,650 500,560 C476,650 452,830 448,1020 L338,1010 C308,680 318,420 346,240 Z"
    : "M350,240 L650,240 C676,430 696,760 692,1096 L538,1100 C536,860 520,660 500,556 C480,660 464,860 462,1100 L308,1096 C304,760 324,430 350,240 Z";
  const wash = design.wash || (kind === "jeans" && c === COLORS.Жинс && !design.pattern) ? [402, 598].map((x) => `<ellipse cx="${x}" cy="640" rx="44" ry="190" fill="#fff" opacity="${design.wash ? 0.5 : 0.24}" filter="url(#blur)"/>`).join("") : "";
  const pockets = back
    ? both(() => piece("M372,372 h96 v92 l-48,26 l-48,-26 Z", c, { flat: true, extra: stitch("M382,372 v84 l38,20 l38,-20 v-84", s) })) + stitch("M356,330 Q500,366 644,330", s)
    : both(() => line("M356,312 C372,372 400,392 336,440", edge(c), 4) + stitch("M366,312 C382,376 408,398 340,452", s)) + (jog ? "" : stitch("M520,300 C524,400 520,440 500,462", s));
  const waist = jog
    ? rib("M342,200 Q500,190 658,200 L654,262 Q500,274 346,262 Z", c, ribLines(352, 658, 192, 272)) +
      (short ? "" : both(() => rib("M338,1000 L450,1010 L440,1082 L346,1076 Z", c, ribLines(346, 450, 1000, 1084)))) +
      (back ? "" : [484, 516].map((x) => line(`M${x},236 C${x - 6},300 ${x + 4},340 ${x - 2},390`, isDark(c) ? "#e4e4e6" : "#f7f7f7", 7)).join(""))
    : piece("M347,200 Q500,190 653,200 L650,250 Q500,262 350,250 Z", c, { flat: true, extra: stitch("M347,210 Q500,200 653,210", s) + stitch("M347,242 Q500,252 653,242", s) }) +
      [370, 440, 560, 630].map((x) => `<rect x="${x - 8}" y="190" width="16" height="72" rx="3" fill="${c}" stroke="${edge(c)}" stroke-width="2.5"/>`).join("") +
      (back ? `<rect x="576" y="204" width="46" height="40" rx="3" fill="${BLUE}"/>` : `<circle cx="500" cy="226" r="13" fill="#b9bcc2" stroke="#63666c" stroke-width="3"/>`) +
      both(() => stitch(short ? "M288,700 L466,710" : "M312,1074 L460,1078", s));
  const body =
    piece(shape, c, {
      dark: short ? ["M500,470 C470,540 440,570 380,600", "M500,470 C530,540 560,570 620,600"] : ["M500,470 C470,540 440,570 380,600", "M500,470 C530,540 560,570 620,600", "M330,830 C380,860 420,850 455,820", "M545,850 C600,880 640,870 680,840", "M330,960 C380,990 420,985 450,960"],
      light: ["M400,420 C380,600 372,800 378,1000", "M610,420 C620,600 622,800 616,1000"], extra: fabric + wash + stripes + tears,
    }) +
    line("M500,300 C498,400 498,480 500,556", edge(c), 4) +
    pockets + waist +
    (kind === "cargo" ? both(() => flapPocket(c, 306, short ? 500 : 620, 104, 150)) : "");
  return design.fit ? `<g transform="translate(500 0) scale(${design.fit} 1) translate(-500 0)">${body}</g>` : body;
}

function shoe(c: string, kind: "low" | "high" | "runner") {
  const white = design.sole ?? "#f3f3f1";
  const lace = "#f3f3f1";
  const accent = design.mark ? second(c) : c === BLUE ? lace : BLUE;
  const panel = design.panel ? second(c) : shade(c, 0.1);
  const high = kind === "high";
  const run = kind === "runner";
  const upper = high
    ? "M112,786 C110,650 124,500 140,396 C160,366 330,346 402,372 C410,430 430,490 470,530 C560,604 660,656 760,680 C850,700 900,730 902,786 Z"
    : run
      ? "M108,792 C92,700 100,610 126,560 C150,544 196,560 246,590 C310,610 370,576 424,520 C452,500 484,510 510,540 C590,626 690,668 790,690 C880,712 926,740 920,790 C700,812 320,812 108,792Z"
      : "M112,786 C104,690 112,600 140,566 C170,548 210,556 250,588 C300,610 360,590 420,528 C450,506 486,512 512,540 C580,610 660,656 760,680 C850,700 900,730 902,786 Z";
  const perforation = Array.from({ length: run ? 130 : 8 }, (_, i) =>
    run
      ? `<circle cx="${280 + (i % 26) * 24 + (Math.floor(i / 26) % 2) * 12}" cy="${620 + Math.floor(i / 26) * 30}" r="4" fill="#000" opacity=".2"/>`
      : `<circle cx="${770 + (i % 4) * 26}" cy="${716 + Math.floor(i / 4) * 22 + (i % 4) * 6}" r="4.5" fill="#000" opacity=".4"/>`,
  ).join("");
  const sole = run
    ? piece("M92,800 C84,760 110,742 150,752 C300,790 600,800 860,760 C916,752 940,790 922,832 C904,876 820,884 740,880 C520,872 300,890 190,880 C120,872 100,850 92,800Z", white, { vertical: true }) +
      `<path d="M96,836 C200,872 320,820 470,838 C640,858 780,850 926,812 C916,872 830,884 740,880 C520,872 300,890 190,880 C130,874 104,860 96,836Z" fill="${design.sole === BLUE ? "#f3f3f1" : BLUE}"/>` +
      line("M180,884 C420,892 620,878 800,882", "#17181b", 10)
    : piece("M104,782 L900,782 C914,800 912,842 896,856 Q500,872 122,858 C102,846 98,806 104,782Z", white, { vertical: true, extra: stitch("M110,802 L900,802", "#b9bab8") }) + line("M122,859 Q500,873 896,857", "#8d8e8c", 6);
  const heel = high
    ? piece("M114,786 C112,690 120,590 130,500 C190,520 250,600 256,690 L262,786 Z", panel, { flat: true, extra: stitch("M136,514 C188,536 238,606 244,690 L250,786", seam(panel)) })
    : piece("M112,786 C106,700 114,620 134,580 C190,600 250,650 258,710 L262,786 Z", panel, { flat: true, extra: stitch("M138,592 C186,612 238,660 246,712 L250,786", seam(panel)) });
  const eyestay = high
    ? piece("M300,360 C340,354 380,360 402,372 C410,430 430,490 470,530 C540,590 610,630 690,660 C670,700 640,700 600,690 C480,650 380,560 330,460 Z", panel, { flat: true, extra: stitch("M314,370 C330,440 390,560 480,620 C540,660 600,684 650,684", seam(panel)) })
    : piece("M420,528 C450,506 486,512 512,540 C570,600 630,638 700,664 C690,700 650,708 610,696 C520,664 450,620 400,560 Z", panel, { flat: true, extra: stitch("M412,562 C470,624 540,664 620,686", seam(panel)) });
  const laceAt: [number, number][] = high
    ? [[338, 404], [350, 446], [370, 488], [396, 528], [432, 566], [474, 598], [522, 626]]
    : [[430, 538], [466, 570], [504, 600], [546, 626], [590, 648]];
  const laces = laceAt.map(([x, y]) => line(`M${x},${y} l58,20`, "#000", 15, 'stroke-opacity=".35"') + line(`M${x},${y} l58,20`, lace, 11)).join("");
  const sy = run ? 652 : 662;
  const marks = { none: "", wave: line(`M300,${sy + 88} C370,${sy + 10} 430,${sy + 100} 500,${sy + 50} S600,${sy + 60} 660,${sy + 66}`, accent, 20), bar: `<path d="M372,${sy} h66 l-40,124 h-66Z" fill="${accent}"/>`, cross: line(`M330,${sy + 112} L450,${sy + 14} M350,${sy + 14} L440,${sy + 112}`, accent, 17), stripes: "" };
  const stripes = design.mark && design.mark !== "stripes" ? marks[design.mark] : [0, 46].map((dx) => `<path d="M${(run ? 360 : 372) + dx},${run ? 652 : 662} h26 l-40,124 h-26 Z" fill="${accent}" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`).join("");
  return (
    `<g transform="translate(0 -10)">` +
    (high
      ? piece("M318,366 C330,320 400,310 424,340 L430,420 Z", panel, { flat: true })
      : piece("M392,570 C392,490 420,454 470,456 C504,466 524,510 534,570 Z", panel, { flat: true }) + `<path d="M140,570 C190,548 330,560 420,532 L400,600 L240,600Z" fill="${mix(c, "#000000", 0.6)}"/>`) +
    piece(upper, c, { dark: ["M250,600 C260,680 250,740 240,780", "M640,690 C620,720 620,750 640,780"], light: ["M180,600 C160,680 160,730 166,780", "M760,690 C820,704 860,730 880,760"], extra: perforation }) +
    (high ? `<path d="M140,396 C160,366 330,346 402,372 C380,396 200,410 140,396Z" fill="${mix(c, "#000000", 0.6)}"/>` : "") +
    heel +
    (run ? "" : piece("M902,786 C900,756 884,734 850,716 C790,700 740,730 716,786 Z", panel, { flat: true, extra: perforation })) +
    eyestay + stripes + laces +
    (high ? piece("M132,440 C200,456 300,448 340,436 L352,476 C300,492 196,498 128,484 Z", accent, { flat: true }) : `<rect x="122" y="586" width="20" height="58" rx="6" fill="${accent}" transform="rotate(6 130 610)"/>`) +
    sole + `</g>`
  );
}

function cap(c: string, back: boolean) {
  const seams = line("M500,356 C420,440 396,580 398,720", seam(c), 3) + line("M500,356 C580,440 604,580 602,720", seam(c), 3) + stitch("M488,360 C410,444 386,580 386,720", seam(c)) + stitch("M512,360 C590,444 614,580 614,720", seam(c));
  const crown =
    piece("M232,700 C220,480 340,360 500,356 C660,360 780,480 768,700 C680,728 320,728 232,700Z", c, { dark: ["M300,480 C290,560 290,640 300,700", "M700,480 C712,560 712,640 700,700"], light: ["M420,400 C390,500 386,600 392,690"], extra: pattern(c, 540) + seams }) +
    `<ellipse cx="500" cy="357" rx="20" ry="9" fill="${c}" stroke="${edge(c)}" stroke-width="3"/>` +
    both(() => `<circle cx="340" cy="500" r="8" fill="#000" fill-opacity=".5" stroke="${seam(c)}" stroke-width="5"/>`);
  if (back)
    return crown + `<path d="M400,712 C400,600 600,600 600,712Z" fill="#d3d5da" stroke="${edge(c)}" stroke-width="5"/>` +
      piece("M392,688 Q500,704 608,688 L608,724 Q500,738 392,724Z", c, { flat: true, extra: stitch("M392,698 Q500,714 608,698", seam(c)) }) +
      `<rect x="486" y="684" width="46" height="52" rx="6" fill="none" stroke="#c3c6cb" stroke-width="8"/>`;
  const b = design.sleeve ? second(c) : c;
  return crown + (design.print ? print(c, 500, design.print === "B" ? 570 : 575, design.print === "B" ? 0.8 : 0.6) : design.bare || design.pattern ? "" : links(500, 560, 0.75, onColor(c), accentOn(c))) +
    piece("M226,690 C320,650 680,650 774,690 C860,740 880,830 836,862 C700,796 300,796 164,862 C120,830 140,740 226,690Z", b, {
      vertical: true, dark: ["M230,700 C340,670 660,670 770,700"],
      extra: [0, 1, 2, 3].map((i) => stitch(`M${206 - i * 12},${724 + i * 28} C320,${684 + i * 28} 680,${684 + i * 28} ${794 + i * 12},${724 + i * 28}`, seam(b))).join(""),
    });
}

function beanie(c: string) {
  const knit = Array.from({ length: 25 }, (_, i) => {
    const x = 250 + i * 21;
    return line(`M${x},760 C${x + (500 - x) * 0.1},560 ${x + (500 - x) * 0.45},420 ${500 + (x - 500) * 0.25},330`, seam(c), 6, 'opacity=".55"');
  }).join("");
  const ball = design.pom ? piece("M500,180 C590,176 620,250 606,306 C590,372 412,372 394,306 C380,250 410,184 500,180Z", second(c), { dark: ["M420,330 C470,350 540,350 590,320"], light: ["M450,220 C470,206 500,200 520,206"] }) : "";
  return (
    ball +
    piece("M244,760 C230,520 330,320 500,316 C670,320 770,520 756,760 Z", c, { dark: ["M330,440 C300,560 300,660 310,740"], light: ["M470,360 C430,500 430,620 440,740"], extra: pattern(c, 560) + knit }) +
    piece("M226,700 Q500,740 774,700 C790,770 790,850 776,910 Q500,950 224,910 C210,850 210,770 226,700Z", c, { extra: ribLines(228, 790, 690, 950, 19).map((d) => line(d, seam(c), 6, 'opacity=".6"')).join("") }) +
    (design.bare ? "" : `<rect x="440" y="790" width="120" height="76" rx="5" fill="#111"/>` + links(500, 828, 0.34, "#ffffff", "#5a70ff"))
  );
}

function backpack(c: string, back: boolean) {
  const body = "M270,470 C270,320 360,250 500,250 C640,250 730,320 730,470 L744,960 C744,1010 716,1034 670,1036 Q500,1044 330,1036 C284,1034 256,1010 256,960 Z";
  const handle = "M440,262 C440,180 560,180 560,262";
  const top_ = line(handle, edge(c), 26) + line(handle, c, 19);
  if (back)
    return top_ + piece(body, c, { extra: piece("M320,420 h360 v520 h-360 Z", shade(c, 0.06), { flat: true }) }) +
      both(() => piece("M372,320 C340,326 324,350 320,400 L300,760 C300,800 330,850 350,900 L392,890 C372,820 372,780 376,740 L424,400 C424,350 410,318 372,320Z", c, { light: ["M360,360 L336,760"], extra: stitch("M346,360 L322,760", seam(c)) }));
  return (
    top_ + piece(body, c, { dark: ["M300,700 C310,820 300,920 320,1010", "M700,600 C690,760 700,900 690,1010"], light: ["M340,360 C320,500 330,700 336,900"], extra: pattern(c, 600) }) +
    metal("M300,520 C296,390 370,312 500,312 C630,312 704,390 700,520") +
    piece("M306,640 Q500,622 694,640 L700,950 C700,984 684,992 654,994 Q500,1002 346,994 C316,992 300,984 300,950Z", c, { dark: ["M330,960 Q500,900 680,960"], light: ["M340,700 L336,930"], extra: (design.pattern === "block" ? "" : pattern(c, 600)) + stitch("M318,660 Q500,642 682,660", seam(c)) }) +
    metal("M322,690 Q500,674 678,690") + pull(668, 684, 52) + (design.pattern ? "" : links(500, 480, 0.5, onColor(c), accentOn(c))) +
    `<path d="M256,760 h22 v90 h-22z M722,760 h22 v90 h-22z" fill="${BLUE}"/>`
  );
}

function crossbody(c: string, back: boolean) {
  const strap = "M252,600 C180,300 420,180 520,190 C700,200 820,380 748,600";
  return (
    line(strap, edge(c), 36) + line(strap, c, 29) + stitch(strap, seam(c)) +
    `<rect x="262" y="262" width="76" height="50" rx="8" fill="none" stroke="#b9bcc2" stroke-width="10" transform="rotate(-48 300 287)"/>` +
    piece("M236,610 C236,574 258,556 296,554 L704,554 C742,556 764,574 764,610 L772,870 C770,916 742,934 700,936 L300,936 C258,934 230,916 228,870 Z", c, { dark: ["M260,900 Q500,850 740,900"], light: ["M290,600 C280,700 282,800 290,900"], extra: pattern(c, 676) }) +
    metal("M262,604 L738,604") +
    (back
      ? piece("M300,680 h400 v200 h-400Z", c, { flat: true, extra: stitch("M310,690 h380 v180 h-380Z", seam(c)) })
      : piece("M276,680 Q500,670 724,680 L730,866 C728,892 712,900 690,900 L310,900 C288,900 272,892 270,866Z", c, { light: ["M310,730 L306,860"], extra: design.pattern === "block" ? "" : pattern(c, 676) }) +
        metal("M296,718 L704,718") + pull(690, 712, 56) + (design.pattern ? "" : links(500, 812, 0.4, onColor(c), accentOn(c))))
  );
}

function sunglasses(c: string, back: boolean) {
  if (design.lens === "round") {
    const metalC = mix(c, "#b9bcc2", 0.35);
    return both(() => line("M176,600 C190,500 240,470 320,452", metalC, 12)) + line("M444,600 C474,566 526,566 556,600", metalC, 14) +
      both(() => `<circle cx="318" cy="640" r="134" fill="url(#lens)" fill-opacity=".94"/><path d="M240,560 L300,530 L250,740 L210,700Z" fill="#fff" opacity=".16"/><circle cx="318" cy="640" r="134" fill="none" stroke="${edge(c)}" stroke-width="17"/><circle cx="318" cy="640" r="134" fill="none" stroke="${metalC}" stroke-width="11"/>`);
  }
  const lens = "M170,590 C170,556 196,544 240,542 L404,546 C440,548 454,566 450,604 C444,700 404,752 318,752 C220,752 174,700 170,590Z";
  return (
    both(() => line(back ? "M160,580 C230,470 330,430 420,424" : "M156,580 C190,500 240,470 320,452", mix(c, "#000000", 0.3), 24)) +
    piece("M444,576 C476,552 524,552 556,576 L552,616 C524,596 476,596 448,616Z", c, { flat: true }) +
    both(() => {
      const id = `l${uid++}`;
      return piece("M140,560 C140,524 180,514 240,512 L410,516 C466,518 484,546 480,604 C472,724 420,784 318,784 C200,784 146,720 144,620 C132,604 136,580 140,560Z", c, { light: ["M170,536 L420,536"] }) +
        `<clipPath id="${id}"><path d="${lens}"/></clipPath><g clip-path="url(#${id})"><path d="${lens}" fill="url(#lens)"/><path d="M200,520 L300,520 L210,780 L110,780Z M330,520 L356,520 L266,780 L240,780Z" fill="#fff" opacity=".16"/></g><path d="${lens}" fill="none" stroke="#000" stroke-width="5"/>`;
    }) +
    both(() => `<rect x="156" y="562" width="10" height="26" rx="4" fill="#d5d7db"/>`)
  );
}

function socks(c: string) {
  const one = (stripe: string) =>
    piece("M400,250 L560,250 C566,440 560,600 568,700 C576,780 640,830 700,890 C760,960 700,1040 610,1010 C520,976 410,900 396,790 C386,680 402,440 400,250Z", c, {
      dark: ["M560,690 C520,760 470,790 400,800", "M420,560 C450,580 500,580 550,560"], light: ["M440,300 C436,460 430,620 440,760"],
      extra: pattern(c, 620) + ribLines(402, 572, 240, 470, 12).map((d) => line(d, seam(c), 3, 'opacity=".7"')).join("") +
        (design.pattern || design.bare ? "" : `<path d="M390,330 h190 v22 h-190z M390,372 h190 v22 h-190z" fill="${stripe}"/>`) + `<path d="M690,870 C770,950 720,1050 600,1014 C600,950 640,900 690,870Z M380,720 C440,740 470,800 460,880 L380,860Z" fill="${shade(c, 0.14)}"/>`,
    });
  if (design.tone !== undefined) return `<g transform="translate(-130 14) rotate(4 500 600)">${one(BLUE)}</g><g transform="translate(40 -6) rotate(-3 500 600)">${one(BLUE)}</g>`;
  return `<g transform="translate(-190 20) rotate(5 500 600)">${one("#8b8e95")}</g><g transform="translate(-40 0)">${one(BLUE)}</g><g transform="translate(110 -10) rotate(-5 500 600)">${one(onColor(c))}</g>`;
}

const collar = (c: string) => both(() => piece("M398,250 C420,236 470,240 500,300 L452,372 C420,340 396,300 398,250Z", c, { flat: true, extra: stitch("M410,262 C414,300 428,334 452,356 L486,302", seam(c)) }));
const collarBack = (c: string) => piece("M392,268 C420,228 580,228 608,268 C580,310 420,310 392,268Z", c, { flat: true });
const placket = (c: string, y2: number, n: number) =>
  piece(`M478,300 h44 V${y2} h-44Z`, c, { flat: true, extra: stitch(`M486,300 V${y2}`, seam(c)) + stitch(`M514,300 V${y2}`, seam(c)) }) +
  Array.from({ length: n }, (_, i) => `<circle cx="500" cy="${350 + (i * (y2 - 400)) / Math.max(1, n - 1)}" r="9" fill="${isDark(c) ? "#54575e" : "#fbfaf6"}" stroke="${edge(c)}" stroke-width="2.5"/>`).join("");
const ribCollar = (c: string) => rib("M384,276 C390,220 420,200 500,200 C580,200 610,220 616,276 C570,318 430,318 384,276Z", c, ribLines(392, 618, 200, 320));

function backPrint(c: string) {
  return links(500, 570, 1.45, onColor(c), BLUE) + `<text x="507" y="820" text-anchor="middle" font-family="Arial" font-weight="700" font-size="34" letter-spacing="14" fill="${onColor(c)}">BROTHERS</text>`;
}

function draw(art: Art, c: string, back: boolean, bodyOnly = false): string {
  const long = { sleeve: "long", back } as const;
  const short = { sleeve: "short", back } as const;
  switch (art) {
    case "tee": return top(c, { ...short, art: back ? "" : design.print ? print(c, 500, 560) : chestMark(c), over: neckRib(c, back) });
    case "teePrint": return top(c, { ...short, art: back ? backPrint(c) : chestMark(c), over: neckRib(c, back) });
    case "hoodie":
      return top(c, {
        ...long, ribbed: true,
        over: (back ? "" : piece("M372,760 L628,760 L690,936 Q500,956 310,936 Z", c, { light: ["M400,790 L350,910"], extra: stitch("M380,772 L322,926", seam(c)) + stitch("M620,772 L678,926", seam(c)) }) + (design.print ? print(c, 500, 610, 0.78) : design.bare || design.pattern || design.sleeve ? "" : links(612, 520, 0.3, onColor(c), accentOn(c)))) + hood(c, back),
      });
    case "crew": return top(c, { ...long, ribbed: true, art: back ? "" : design.print ? print(c, 500, 560) : chestMark(c), over: neckRib(c, back) + (back ? "" : line("M476,322 L500,356 L524,322", seam(c), 3)) });
    case "polo": return top(c, { ...short, over: back ? collarBack(c) : placket(c, 520, 3) + collar(c) });
    case "overshirt": return top(c, { ...long, over: back ? collarBack(c) + stitch("M290,400 Q500,424 710,400", seam(c)) : placket(c, 1004, 7) + collar(c) + both(() => flapPocket(c, 330, 460, 118, 150)) });
    case "bomber":
      return top(c, { ...long, ribbed: true, over: ribCollar(c) + (back ? "" : metal("M500,300 L500,1070", 10) + both(() => line("M352,800 L412,900", edge(c), 14) + metal("M352,800 L412,900", 5)) + pull(494, 316, 52)) + (back && design.print ? print(c, 500, 600, 1.3) : "") });
    case "puffer":
      return top(c, {
        ...long, quilt: true, bodyOnly,
        over: piece("M376,290 C372,200 410,168 500,168 C590,168 628,200 624,290 C580,340 420,340 376,290Z", c, { extra: line("M372,236 Q500,270 628,236", edge(c), 4) }) +
          (back ? "" : metal("M500,212 L500,1008", 10) + pull(494, 232, 56, c === BLUE ? "#ffffff" : BLUE) + (design.bare || design.pattern || design.sleeve ? "" : links(612, 452, 0.3, onColor(c), accentOn(c)))),
      });
    case "vest": return draw("puffer", c, back, true);
    case "longTee": return top(c, { ...long, art: back ? "" : design.print ? print(c, 500, 560) : chestMark(c), over: neckRib(c, back) });
    case "knit": return top(c, { ...long, ribbed: true, knit: true, over: neckRib(c, back) });
    case "zip": case "wind":
      return top(c, {
        ...long, ribbed: art === "zip",
        over: (back ? "" : metal(`M500,384 L500,${art === "zip" ? 1070 : 1008}`, 10) + pull(494, 400, 52, c === BLUE ? "#ffffff" : BLUE) + both(() => line("M350,790 L404,920", edge(c), 13) + stitch("M336,794 L390,926", seam(c)))) + hood(c, back),
      });
    case "track":
      return top(c, { ...long, ribbed: true, over: ribCollar(second(c)) + (back ? "" : metal("M500,214 L500,1070", 9) + pull(494, 232, 50, accentOn(c)) + both(() => line("M352,800 L398,910", edge(c), 10)) + links(612, 430, 0.28, onColor(c), accentOn(c))) });
    case "shirt": return top(c, { ...long, over: back ? collarBack(c) + stitch("M290,400 Q500,424 710,400", seam(c)) : placket(c, 1004, 7) + collar(c) + piece("M566,440 h110 v112 l-55,24 l-55,-24Z", c, { flat: true, extra: stitch("M575,440 v106 l46,20 l46,-20 v-106", seam(c)) }) });
    case "denimJacket":
      return top(c, { ...long, over: back ? collarBack(c) + stitch("M290,420 Q500,440 710,420 M400,430 L430,1000 M600,430 L570,1000", "#c98a45") : stitch("M290,440 Q400,456 478,452 M522,452 Q600,456 710,440 M380,620 L420,1000 M620,620 L580,1000", "#c98a45") + placket(c, 1004, 6) + collar(c) + both(() => flapPocket(c, 336, 460, 112, 130)) + rib("M280,986 Q500,1014 720,986 L714,1046 Q500,1072 286,1046 Z", c, []) });
    case "tank": {
      const d = back ? "M372,262 C420,320 580,320 628,262 L668,272 C652,380 684,440 716,470 C722,640 712,800 722,1000 Q500,1026 278,1000 C288,800 278,640 284,470 C316,440 348,380 332,272Z" : "M372,262 C410,400 590,400 628,262 L668,272 C652,380 684,440 716,470 C722,640 712,800 722,1000 Q500,1026 278,1000 C288,800 278,640 284,470 C316,440 348,380 332,272Z";
      return piece(d, c, { ...BODY_FOLDS, extra: pattern(c) + (back ? "" : design.print ? print(c, 500, 600) : "") + stitch("M282,978 Q500,1004 718,978", seam(c)) }) + both(() => line("M332,272 C348,380 316,440 284,470", second(c), 11)) + line(back ? "M372,262 C420,320 580,320 628,262" : "M372,262 C410,400 590,400 628,262", second(c), 11);
    }
    case "cargo": case "jeans": case "jogger": case "chino": return pants(c, art, back);
    case "trackPants": return pants(c, "jogger", back);
    case "shorts": return pants(c, "chino", back, true);
    case "jeanShorts": return pants(c, "jeans", back, true);
    case "cargoShorts": return pants(c, "cargo", back, true);
    case "sportShorts": return pants(c, "jogger", back, true);
    case "bucket":
      return piece("M318,640 L356,400 C372,360 628,360 644,400 L682,640 Z", c, { dark: ["M360,460 L336,630"], light: ["M440,390 L420,630"], extra: pattern(c, 520) + stitch("M358,410 C420,384 580,384 642,410", seam(c)) }) +
        piece("M318,630 C420,664 580,664 682,630 C760,690 850,790 840,824 C700,900 300,900 160,824 C150,790 240,690 318,630Z", design.pattern === "block" ? second(c) : c, { vertical: true, extra: (design.pattern === "block" ? "" : pattern(c, 520)) + [0, 1, 2, 3].map((i) => stitch(`M${300 - i * 34},${670 + i * 38} C420,${706 + i * 42} 580,${706 + i * 42} ${700 + i * 34},${670 + i * 38}`, seam(c))).join("") }) +
        (design.print ? print(c, 500, 530, 0.55) : "");
    case "tote": {
      const strap = "M390,470 C384,200 616,200 610,470";
      return line(strap, edge(c), 34) + line(strap, c, 27) + piece("M250,440 L750,440 L776,1010 Q500,1030 224,1010Z", c, { dark: ["M280,980 C380,930 620,930 720,980"], light: ["M300,480 L284,900"], extra: pattern(c, 700) + stitch("M252,466 L748,466", seam(c)) }) + (design.print ? print(c, 500, 730, 1.05) : "");
    }
    case "duffel": {
      const handles = "M360,600 C350,330 650,330 640,600";
      return line(handles, edge(c), 36) + line(handles, shade(c, 0.12), 28) +
        piece("M220,540 C240,480 760,480 780,540 C850,580 860,820 800,880 Q500,910 200,880 C140,820 150,580 220,540Z", c, { dark: ["M220,860 C400,800 600,800 780,860"], light: ["M240,580 C220,680 220,760 236,840"], extra: pattern(c, 690) + (back ? "" : [352, 620].map((x) => `<rect x="${x}" y="470" width="28" height="440" fill="${shade(c, 0.14)}" stroke="${edge(c)}" stroke-width="2"/>`).join("")) }) +
        metal("M236,552 C400,516 600,516 764,552") + pull(740, 548, 54) + both(() => `<rect x="176" y="640" width="34" height="70" rx="8" fill="${shade(c, 0.14)}" stroke="${edge(c)}" stroke-width="3"/>`) + (back || design.pattern ? "" : links(500, 720, 0.55, onColor(c), accentOn(c)));
    }
    case "beltbag": {
      const belt = "M250,640 C60,560 120,330 500,330 C880,330 940,560 750,640";
      return line(belt, edge(c), 44) + line(belt, shade(c, 0.1), 36) + `<rect x="452" y="296" width="96" height="70" rx="12" fill="#2a2c31" stroke="#0e0f11" stroke-width="4"/>` +
        piece("M236,600 C300,560 700,560 764,600 C800,700 760,850 660,872 Q500,892 340,872 C240,850 200,700 236,600Z", c, { dark: ["M280,840 C400,800 600,800 720,840"], light: ["M280,620 C260,700 280,780 310,830"], extra: pattern(c, 712) }) +
        (back ? stitch("M300,640 Q500,620 700,640 V800 Q500,826 300,800Z", seam(c)) : metal("M268,650 C400,622 600,622 732,650") + pull(712, 640, 54) + (design.pattern ? "" : links(500, 760, 0.42, onColor(c), accentOn(c))));
    }
    case "belt": {
      const strip = "M210,560 C210,440 790,440 790,560 V650 C790,540 210,540 210,650Z";
      const front = "M206,560 C210,700 790,700 794,560 V664 C790,810 210,810 206,664Z";
      return piece(strip, mix(c, "#000000", 0.35), { flat: true }) + piece(front, c, { light: ["M300,690 C420,716 580,716 700,690"], extra: pattern(c, 700) + stitch("M212,590 C230,716 770,716 788,590 M212,644 C230,786 770,786 788,644", seam(c)) }) +
        (back ? "" : `<rect x="424" y="650" width="152" height="150" rx="16" fill="none" stroke="#5d6068" stroke-width="28"/><rect x="424" y="650" width="152" height="150" rx="16" fill="none" stroke="#cfd2d8" stroke-width="19"/>` + line("M500,655 L500,790", "#cfd2d8", 13) + [620, 664, 706].map((x, i) => `<ellipse cx="${x}" cy="${714 - i * 11}" rx="7" ry="9" fill="#000" opacity=".6"/>`).join(""));
    }
    case "scarf": {
      const fringe = (x1: number, x2: number, y: number) => ribLines(x1 + 6, x2, y, y + 60, 13).map((d) => line(d, c, 6)).join("");
      return fringe(540, 690, 896) + piece("M540,300 H690 V900 H540Z", mix(c, "#000000", 0.14), { light: ["M580,340 V860"], extra: pattern(mix(c, "#000000", 0.14), 620) }) +
        fringe(320, 480, 1004) + piece("M320,300 H480 V1010 H320Z", c, { dark: ["M460,360 C440,560 450,800 460,980"], light: ["M360,340 V960"], extra: pattern(c, 700) }) +
        piece("M304,330 C290,190 400,150 505,150 C610,150 720,190 706,330 C690,420 610,440 505,440 C400,440 320,420 304,330Z", c, { dark: ["M340,380 C420,330 590,330 670,380"], light: ["M360,230 C430,190 570,190 650,230"], extra: pattern(c, 300) });
    }
    case "wallet":
      return piece("M236,470 Q240,440 270,440 H730 Q760,440 764,470 V800 Q760,832 730,832 H270 Q240,832 236,800Z", mix(c, "#000000", 0.25), { flat: true }) +
        piece("M224,490 Q226,458 258,458 H742 Q774,458 776,490 V816 Q774,850 742,850 H258 Q226,850 224,816Z", c, { dark: ["M260,820 C420,780 580,780 740,820"], light: ["M270,500 C260,600 262,700 270,800"], extra: pattern(c, 654) + stitch("M242,476 H758 V832 H242Z", seam(c)) }) +
        (back ? piece("M300,540 h400 v120 h-400Z", shade(c, 0.07), { flat: true, extra: stitch("M310,550 h380 v100 h-380Z", seam(c)) }) : design.pattern ? "" : links(690, 780, 0.3, onColor(c), accentOn(c)));
    case "low": case "high": case "runner": return back ? mirror(shoe(c, art)) : shoe(c, art);
    case "cap": return cap(c, back);
    case "beanie": return beanie(c);
    case "backpack": return backpack(c, back);
    case "crossbody": return crossbody(c, back);
    case "sunglasses": return sunglasses(c, back);
    case "socks": return socks(c);
  }
}

/** Шалан дээр тавьсан зүйлсийн доод ирмэг; бусад нь хананд өлгөөтэй мэт сүүдэртэй */
const FLOOR_Y: Partial<Record<Art, number>> = { low: 852, high: 852, runner: 876, backpack: 1036, cap: 850, beanie: 926, crossbody: 934, bucket: 880, tote: 1020, duffel: 894, beltbag: 880, belt: 790, wallet: 846 };
/** Ойрын зургийн төв цэг */
const FOCUS: Partial<Record<Art, [number, number]>> = {
  shorts: [430, 330], jeanShorts: [430, 330], cargoShorts: [400, 560], sportShorts: [480, 300], chino: [430, 340], trackPants: [480, 340], bucket: [500, 620], tote: [500, 700], duffel: [560, 640], beltbag: [560, 720], belt: [500, 700], scarf: [420, 420], wallet: [640, 700],
  low: [520, 660], high: [420, 560], runner: [520, 680], cargo: [400, 640], jeans: [430, 340], jogger: [480, 340],
  cap: [500, 600], beanie: [500, 780], sunglasses: [400, 630], socks: [480, 420], backpack: [560, 640], crossbody: [580, 760],
};

/** Зүйлийн босоо төв: кадрын голд байрлуулна */
const CENTER_Y: Partial<Record<Art, number>> = { low: 650, high: 600, runner: 660, cap: 610, beanie: 620, crossbody: 560, hoodie: 590, puffer: 590, sunglasses: 620, vest: 590, zip: 590, wind: 560, shorts: 460, jeanShorts: 460, cargoShorts: 460, sportShorts: 460, bucket: 620, tote: 640, duffel: 640, beltbag: 600, belt: 630, scarf: 610, wallet: 645 };

function scene(art: Art, color: string, kind: "front" | "back" | "close") {
  const bg = kind === "back" ? ["#dfe0e4", "#c9cbd1"] : ["#f1f1f3", "#dddee2"];
  const y = art === "cap" && kind === "back" ? 734 : FLOOR_Y[art];
  const [fx, fy] = FOCUS[art] ?? [570, 440];
  const zoom = kind === "close" ? `transform="translate(500 625) rotate(-8) scale(2.1) translate(${-fx} ${-fy})"` : `transform="translate(500 625) scale(${/shorts$/i.test(art) ? 1.5 : 1.12}) translate(-500 ${-(CENTER_Y[art] ?? 640)})"`;
  const floor = y && kind !== "close" ? `<ellipse cx="500" cy="${y}" rx="390" ry="24" fill="#000" opacity=".42" filter="url(#blur)"/>` : "";
  const shadow = y || kind === "close" ? "" : 'filter="url(#drop)"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>
    <radialGradient id="bg" cx=".42" cy=".38" r=".85"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></radialGradient>
    <linearGradient id="lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${design.tint?.[0] ?? "#0a0c14"}"/><stop offset="1" stop-color="${design.tint?.[1] ?? "#3550ff"}"/></linearGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="blur" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="22"/></filter>
    <filter id="drop" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="20"/><feOffset dx="10" dy="24"/><feComponentTransfer><feFuncA type="linear" slope=".32"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs><rect width="${W}" height="${H}" fill="url(#bg)"/><g ${zoom}>${floor}<g ${shadow}>${draw(art, color, kind === "back")}</g></g></svg>`;
}

/** Даавууны нарийн ширхэг */
async function grain() {
  const n = W * H;
  const buf = Buffer.alloc(n * 4);
  let s = 7;
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    const v = (s >> 12) & 255;
    buf.fill(v > 127 ? 255 : 0, i * 4, i * 4 + 3);
    buf[i * 4 + 3] = Math.abs(v - 127) >> 4;
  }
  return sharp(buf, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
}

async function main() {
  const root = path.join(process.cwd(), "public");
  const all = process.argv.includes("--all");
  await mkdir(path.join(root, "images/products"), { recursive: true });
  const noise = await grain();
  let n = 0;
  for (const p of [...PRODUCTS, ...MORE_PRODUCTS]) {
    design = p.design ?? {};
    const views = viewsOf(p);
    for (const color of p.colors)
      for (const view of views) {
        const file = path.join(root, imageUrl(p.slug, color, view));
        if (existsSync(file) && !all) continue;
        // Хоёр зурагтай барааны 2 дахь нь ойрын зураг. Нуруундаа зурагтай бомберт нуруу нь чухал
        const kind = p.design?.print && p.art === "bomber" && view === "2" ? "back" : ({ "1": "front", "2": views.length === 2 ? "close" : "back", "3": "close" } as const)[view as View];
        const full = await sharp(Buffer.from(scene(p.art, COLORS[color], kind))).composite([{ input: noise }]).png().toBuffer();
        // Нэмэлт барааны зургийг дискний зай хэмнэж арай жижгээр хадгална
        await (p.design ? sharp(full).resize(800, 1000).webp({ quality: 78 }) : sharp(full).webp({ quality: 84 })).toFile(file);
        n++;
      }
  }
  console.log(`${n} барааны зураг бэлэн боллоо.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
