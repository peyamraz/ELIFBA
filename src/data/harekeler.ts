import type { Letter } from "./letters";

export interface Hareke {
  id: "ustun" | "esre" | "otre" | "cezm" | "sedde";
  name: string;
  arName: string;
  /** Birleşik işaret karakteri */
  mark: string;
  /** Seçici düğmesinde gösterilen örnek (ب + işaret) */
  demo: string;
  desc: string;
  /** Harf kabul etmez mi? (elif cezm/şedde almaz) */
  note?: string;
}

export const HAREKELER: Hareke[] = [
  {
    id: "ustun",
    name: "Üstün",
    arName: "Fetha",
    mark: "\u064E",
    demo: "بَ",
    desc: "Harfin üzerine konan eğik çizgidir. İnce harfleri “e”, kalın harfleri “a” sesiyle okutur.",
  },
  {
    id: "esre",
    name: "Esre",
    arName: "Kesra",
    mark: "\u0650",
    demo: "بِ",
    desc: "Harfin altına konan eğik çizgidir. İnce harfleri “i”, kalın harfleri “ı-i” arası bir sesle okutur.",
  },
  {
    id: "otre",
    name: "Ötre",
    arName: "Damme",
    mark: "\u064F",
    demo: "بُ",
    desc: "Harfin üzerine konan küçük vav şeklindeki işarettir. İnce harfleri “ü-u” arası, kalın harfleri “u” sesiyle okutur.",
  },
  {
    id: "cezm",
    name: "Cezm",
    arName: "Sükûn",
    mark: "\u0652",
    demo: "بْ",
    desc: "Harfin üzerine konan küçük yuvarlaktır. Harfi sessiz (harekesiz) yapar ve bir önceki harfe bağlar.",
  },
  {
    id: "sedde",
    name: "Şedde",
    arName: "Şedde",
    mark: "\u0651",
    demo: "بَّ",
    desc: "Harfin üzerine konan “w” benzeri işarettir. Üzerine geldiği harfi iki kere okutur.",
  },
];

export const harekeById = (id: string): Hareke =>
  HAREKELER.find((h) => h.id === id) ?? HAREKELER[0];

/** Elif cezm ve şedde almaz; vav/ye pratikte nadiren şeddelenir. */
export function harfAlirMi(letter: Letter, hareke: Hareke): boolean {
  if (letter.id === "elif" && (hareke.id === "cezm" || hareke.id === "sedde")) return false;
  return true;
}

/** Harekeli biçim: Arapça metin (telaffuz için) ve Türkçe ses karşılığı */
export function harekeli(letter: Letter, hareke: Hareke): { ar: string; tr: string } {
  const vokal = (ince: string, kalin: string) => (letter.kalin ? kalin : ince);
  switch (hareke.id) {
    case "ustun":
      return { ar: `${letter.glyph}\u064E`, tr: `${letter.base}${vokal("e", "a")}` };
    case "esre":
      return { ar: `${letter.glyph}\u0650`, tr: `${letter.base}${vokal("i", "ı")}` };
    case "otre":
      return { ar: `${letter.glyph}\u064F`, tr: `${letter.base}${vokal("ü", "u")}` };
    case "cezm":
      return { ar: `${letter.glyph}\u0652`, tr: letter.base ? `${letter.base} — sessiz` : "sessiz" };
    case "sedde":
      return { ar: `${letter.glyph}\u0651\u064E`, tr: `${letter.base}${letter.base}e` };
  }
}
