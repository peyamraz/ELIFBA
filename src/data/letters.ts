export interface LetterForms {
  isolated: string;
  final?: string;
  initial?: string;
  medial?: string;
}

export interface Letter {
  id: string;
  /** Türkçe adı: Be, Hı, Sad… */
  name: string;
  /** Harekeli Arapça adı (telaffuz için): بَاء */
  arName: string;
  glyph: string;
  /** İnce / Kalın / Boğazdan… kısa etiket */
  tag: string;
  /** Türkçe okunuş ve kural açıklaması */
  note: string;
  /** Mahreç: sesin ağızdan çıkış yeri */
  mahrec: string;
  /** Kalın harf mi? (hareke sesini belirler: a, ı, u) */
  kalin: boolean;
  /** Hareke deneyinde kullanılacak Türkçe ünsüz tabanı */
  base: string;
  forms: LetterForms;
  joins: boolean;
  /** Harekeli örnek kelime (Arap harfli) */
  wordArabic: string;
  /** Türkçe yazılışı */
  wordLatin: string;
  /** Kelimenin anlamı */
  wordMeaning: string;
}

/**
 * Kur'an elifbasının 28 harfi, sağdan sola okunuş sırasıyla.
 * Harf biçimleri Unicode "Arabic Presentation Forms" bloğundan gelir:
 * yalın / sonda / başta / ortada.
 */
export const LETTERS: Letter[] = [
  {
    id: "elif", name: "Elif", arName: "أَلِف", glyph: "ا",
    tag: "İnce",
    note: "Elifbanın ilk harfi. Tek başına bir ses vermez; hareke aldığında “e, i, ü” seslerini taşır, bazen de sessiz bir destek olur.",
    mahrec: "Boğazın en alt kısmı",
    kalin: false, base: "",
    forms: { isolated: "\uFE8D", final: "\uFE8E" }, joins: false,
    wordArabic: "أَسَدٌ", wordLatin: "Esed", wordMeaning: "aslan",
  },
  {
    id: "be", name: "Be", arName: "بَاء", glyph: "ب",
    tag: "İnce",
    note: "Altındaki tek noktasıyla tanınır. İnce okunur; dudaklar kapanır, kısa bir patlamayla açılır.",
    mahrec: "İki dudak",
    kalin: false, base: "b",
    forms: { isolated: "\uFE8F", final: "\uFE90", initial: "\uFE91", medial: "\uFE92" }, joins: true,
    wordArabic: "بَابٌ", wordLatin: "Bâb", wordMeaning: "kapı",
  },
  {
    id: "te", name: "Te", arName: "تَاء", glyph: "ت",
    tag: "İnce",
    note: "Üstünde yan yana iki nokta taşır. İnce ve nettir; dil ucu üst dişlere dokunur.",
    mahrec: "Dil ucu ve üst dişler",
    kalin: false, base: "t",
    forms: { isolated: "\uFE95", final: "\uFE96", initial: "\uFE97", medial: "\uFE98" }, joins: true,
    wordArabic: "تَاجٌ", wordLatin: "Tâc", wordMeaning: "taç",
  },
  {
    id: "se", name: "Se", arName: "ثَاء", glyph: "ث",
    tag: "İnce · Peltek",
    note: "Peltek se: dil ucu dişlerin arasına hafifçe değer, hava sızarak çıkar. Te’nin üç noktalı kardeşidir.",
    mahrec: "Dil ucu ve üst diş uçları",
    kalin: false, base: "s",
    forms: { isolated: "\uFE99", final: "\uFE9A", initial: "\uFE9B", medial: "\uFE9C" }, joins: true,
    wordArabic: "ثَوْبٌ", wordLatin: "Sevb", wordMeaning: "elbise",
  },
  {
    id: "cim", name: "Cim", arName: "جِيم", glyph: "ج",
    tag: "İnce",
    note: "Ortasındaki tek nokta gizlidir. İnce bir “c” sesiyle, boğaza kaçmadan okunur.",
    mahrec: "Dil ortası ve üst damak",
    kalin: false, base: "c",
    forms: { isolated: "\uFE9D", final: "\uFE9E", initial: "\uFE9F", medial: "\uFEA0" }, joins: true,
    wordArabic: "جَبَلٌ", wordLatin: "Cebel", wordMeaning: "dağ",
  },
  {
    id: "ha", name: "Ha", arName: "حَاء", glyph: "ح",
    tag: "Boğazdan sert",
    note: "Boğazdan çıkan sert bir sestir. Noktasızdır; camı buğulandıran sıcak nefes gibi duyulur.",
    mahrec: "Boğazın ortası",
    kalin: false, base: "h",
    forms: { isolated: "\uFEA1", final: "\uFEA2", initial: "\uFEA3", medial: "\uFEA4" }, joins: true,
    wordArabic: "حَبْلٌ", wordLatin: "Habl", wordMeaning: "ip",
  },
  {
    id: "hi", name: "Hı", arName: "خَاء", glyph: "خ",
    tag: "Hırıltılı · Kalın",
    note: "Hırıltılı ve kalın bir “h”. Boğazın gerisinden, hafifçe sürtünerek çıkar; üstündeki nokta onu “ha”dan ayırır.",
    mahrec: "Boğazın üst kısmı (dil köküne yakın)",
    kalin: true, base: "h",
    forms: { isolated: "\uFEA5", final: "\uFEA6", initial: "\uFEA7", medial: "\uFEA8" }, joins: true,
    wordArabic: "خُبْزٌ", wordLatin: "Hubz", wordMeaning: "ekmek",
  },
  {
    id: "dal", name: "Dal", arName: "دَال", glyph: "د",
    tag: "İnce",
    note: "Küçük bir sırt gibidir. İnce okunur; kendinden sonra gelen harfe elini uzatmaz, arkasını dönmez.",
    mahrec: "Dil ucu ve üst dişlerin iç yüzü",
    kalin: false, base: "d",
    forms: { isolated: "\uFEA9", final: "\uFEAA" }, joins: false,
    wordArabic: "دَلْوٌ", wordLatin: "Delv", wordMeaning: "kova",
  },
  {
    id: "zel", name: "Zel", arName: "ذَال", glyph: "ذ",
    tag: "İnce · Peltek",
    note: "Peltek ze: dil dişlerin arasında titrer, “ezan”daki ince z sesidir. Dal’ın noktalısıdır.",
    mahrec: "Dil ucu ve üst diş uçları",
    kalin: false, base: "z",
    forms: { isolated: "\uFEAB", final: "\uFEAC" }, joins: false,
    wordArabic: "ذَهَبٌ", wordLatin: "Zeheb", wordMeaning: "altın",
  },
  {
    id: "ra", name: "Ra", arName: "رَاء", glyph: "ر",
    tag: "Kalın veya ince",
    note: "Duruma göre kalın veya ince okunur; tek başına değil, komşularına bakarak karar verilir. Aşağıya akan bir su gibi kıvrılır.",
    mahrec: "Dil ucu",
    kalin: false, base: "r",
    forms: { isolated: "\uFEAD", final: "\uFEAE" }, joins: false,
    wordArabic: "رَجُلٌ", wordLatin: "Racul", wordMeaning: "adam",
  },
  {
    id: "ze", name: "Ze", arName: "زَاي", glyph: "ز",
    tag: "Keskin · İnce",
    note: "Keskin ve ince bir z; arı vızıltısı gibi sürekli çıkar. Ra’nın başına bir nokta konmuş hâlidir.",
    mahrec: "Dil ucu ve üst diş uçları",
    kalin: false, base: "z",
    forms: { isolated: "\uFEAF", final: "\uFEB0" }, joins: false,
    wordArabic: "زَيْتٌ", wordLatin: "Zeyt", wordMeaning: "yağ",
  },
  {
    id: "sin", name: "Sin", arName: "سِين", glyph: "س",
    tag: "İnce",
    note: "Üç dişiyle ince, ıslıklı bir s sesi verir; “sabah” gibi kelimelerde duyulur.",
    mahrec: "Dil ucu ve alt dişler",
    kalin: false, base: "s",
    forms: { isolated: "\uFEB1", final: "\uFEB2", initial: "\uFEB3", medial: "\uFEB4" }, joins: true,
    wordArabic: "سَمَكٌ", wordLatin: "Semek", wordMeaning: "balık",
  },
  {
    id: "sin-pec", name: "Şın", arName: "شِين", glyph: "ش",
    tag: "İnce",
    note: "Sin’in üstünde üç nokta; “şeker” derken çıkan “şşş” sesidir.",
    mahrec: "Dil ortası",
    kalin: false, base: "ş",
    forms: { isolated: "\uFEB5", final: "\uFEB6", initial: "\uFEB7", medial: "\uFEB8" }, joins: true,
    wordArabic: "شَجَرٌ", wordLatin: "Şecer", wordMeaning: "ağaç",
  },
  {
    id: "sad", name: "Sad", arName: "صَاد", glyph: "ص",
    tag: "Kalın",
    note: "Kalın bir s; ağzın içini doldurarak, dilin yanıyla damağa yaslanarak okunur. “Sabr” onunla başlar.",
    mahrec: "Dil ucu ve dilin iki yanı",
    kalin: true, base: "s",
    forms: { isolated: "\uFEB9", final: "\uFEBA", initial: "\uFEBB", medial: "\uFEBC" }, joins: true,
    wordArabic: "صَبْرٌ", wordLatin: "Sabr", wordMeaning: "sabır",
  },
  {
    id: "dad", name: "Dad", arName: "ضَاد", glyph: "ض",
    tag: "Kalın",
    note: "Kalın bir d; Arapçaya mahsustur, dilin yanıyla damağa yaslanarak çıkar. Bu yüzden Arapçaya “dad dili” denir.",
    mahrec: "Dilin bir yanı ve üst azı dişler",
    kalin: true, base: "d",
    forms: { isolated: "\uFEBD", final: "\uFEBE", initial: "\uFEBF", medial: "\uFEC0" }, joins: true,
    wordArabic: "ضَوْءٌ", wordLatin: "Dav’", wordMeaning: "ışık",
  },
  {
    id: "ti", name: "Tı", arName: "طَاء", glyph: "ط",
    tag: "Kalın",
    note: "Tok ve kalın bir t; kelimenin içini bir davul gibi doldurur.",
    mahrec: "Dil ucu ve üst diş kökleri",
    kalin: true, base: "t",
    forms: { isolated: "\uFEC1", final: "\uFEC2", initial: "\uFEC3", medial: "\uFEC4" }, joins: true,
    wordArabic: "طَبَقٌ", wordLatin: "Tabak", wordMeaning: "tabak",
  },
  {
    id: "zi", name: "Zı", arName: "ظَاء", glyph: "ظ",
    tag: "Kalın · Peltek",
    note: "Kalın ve peltek bir z; dil ucu dişlerin arasında, boğaza yaslanarak okunur.",
    mahrec: "Dil ucu ve üst diş uçları",
    kalin: true, base: "z",
    forms: { isolated: "\uFEC5", final: "\uFEC6", initial: "\uFEC7", medial: "\uFEC8" }, joins: true,
    wordArabic: "ظَرْفٌ", wordLatin: "Zarf", wordMeaning: "zarf",
  },
  {
    id: "ayn", name: "Ayn", arName: "عَيْن", glyph: "ع",
    tag: "Boğazdan sıkılarak",
    note: "Boğazdan sıkılarak çıkan, Türkçede eşi olmayan bir ses. Boğaz hafifçe daraltılır; derin bir “a” gibi tınlar.",
    mahrec: "Boğazın ortası",
    kalin: false, base: "",
    forms: { isolated: "\uFEC9", final: "\uFECA", initial: "\uFECB", medial: "\uFECC" }, joins: true,
    wordArabic: "عَيْنٌ", wordLatin: "Ayn", wordMeaning: "göz",
  },
  {
    id: "gayn", name: "Ğayn", arName: "غَيْن", glyph: "غ",
    tag: "Kalın · Hırıltılı Ğ",
    note: "Kalın, hırıltılı bir ğ sesi. Ayn’ın noktalısıdır; boğazın gerisinden yumuşakça sürtünerek çıkar.",
    mahrec: "Boğazın üst kısmı (dil kökü)",
    kalin: true, base: "ğ",
    forms: { isolated: "\uFECD", final: "\uFECE", initial: "\uFECF", medial: "\uFED0" }, joins: true,
    wordArabic: "غَيْمٌ", wordLatin: "Ğaym", wordMeaning: "bulut",
  },
  {
    id: "fe", name: "Fe", arName: "فَاء", glyph: "ف",
    tag: "İnce",
    note: "Üst dişler alt dudağa değer; ince bir f. Tek noktası başının üstündedir.",
    mahrec: "Üst dişler ve alt dudak",
    kalin: false, base: "f",
    forms: { isolated: "\uFED1", final: "\uFED2", initial: "\uFED3", medial: "\uFED4" }, joins: true,
    wordArabic: "فِيلٌ", wordLatin: "Fîl", wordMeaning: "fil",
  },
  {
    id: "kaf", name: "Kaf", arName: "قَاف", glyph: "ق",
    tag: "Kalın",
    note: "Kalın bir k; dil kökünden, boğaza yakın yerden tokça çıkar. İki noktası göğsünde taşınır.",
    mahrec: "Dil kökü ve üst damak",
    kalin: true, base: "k",
    forms: { isolated: "\uFED5", final: "\uFED6", initial: "\uFED7", medial: "\uFED8" }, joins: true,
    wordArabic: "قَلَمٌ", wordLatin: "Kalem", wordMeaning: "kalem",
  },
  {
    id: "kef", name: "Kef", arName: "كَاف", glyph: "ك",
    tag: "İnce",
    note: "İnce bir k; kafın aksine boğaza yaslanmaz, dil ortasından rahatça çıkar.",
    mahrec: "Dil ortası ve üst damak",
    kalin: false, base: "k",
    forms: { isolated: "\uFED9", final: "\uFEDA", initial: "\uFEDB", medial: "\uFEDC" }, joins: true,
    wordArabic: "كِتَابٌ", wordLatin: "Kitâb", wordMeaning: "kitap",
  },
  {
    id: "lam", name: "Lam", arName: "لَام", glyph: "ل",
    tag: "İnce",
    note: "Eliften uzun, kıvrık boyunlu harf; ince ve akıcı bir l sesidir. “Lale”nin ilk kıvrımıdır.",
    mahrec: "Dilin iki yanı ve üst diş etleri",
    kalin: false, base: "l",
    forms: { isolated: "\uFEDD", final: "\uFEDE", initial: "\uFEDF", medial: "\uFEE0" }, joins: true,
    wordArabic: "لَبَنٌ", wordLatin: "Leben", wordMeaning: "süt",
  },
  {
    id: "mim", name: "Mim", arName: "مِيم", glyph: "م",
    tag: "İnce",
    note: "Küçük bir daire ve kuyruk; dudakların kapandığı o yumuşak an, genizde tınlar.",
    mahrec: "İki dudak ve geniz",
    kalin: false, base: "m",
    forms: { isolated: "\uFEE1", final: "\uFEE2", initial: "\uFEE3", medial: "\uFEE4" }, joins: true,
    wordArabic: "مَاءٌ", wordLatin: "Mâ’", wordMeaning: "su",
  },
  {
    id: "nun", name: "Nun", arName: "نُون", glyph: "ن",
    tag: "İnce",
    note: "Bir çanak ve içinde inci gibi bir nokta; genizde tınlayan ince bir n.",
    mahrec: "Dil ucu ve geniz",
    kalin: false, base: "n",
    forms: { isolated: "\uFEE5", final: "\uFEE6", initial: "\uFEE7", medial: "\uFEE8" }, joins: true,
    wordArabic: "نُورٌ", wordLatin: "Nûr", wordMeaning: "nur, ışık",
  },
  {
    id: "vav", name: "Vav", arName: "وَاو", glyph: "و",
    tag: "Dudaklar yuvarlatılarak",
    note: "Dudaklar yuvarlatılarak okunur; bazen “v”, bazen “û” ve “o” sesi verir. Kendinden sonra gelen harfe bağlanmaz.",
    mahrec: "İki dudak",
    kalin: false, base: "v",
    forms: { isolated: "\uFEED", final: "\uFEEE" }, joins: false,
    wordArabic: "وَطَنٌ", wordLatin: "Vatan", wordMeaning: "vatan",
  },
  {
    id: "he", name: "He", arName: "هَاء", glyph: "ه",
    tag: "Göğüsten yumuşak",
    note: "Göğüsten gelen yumuşak bir h; nefesin kendisi gibidir. Kelime sonunda yuvarlaklaşır.",
    mahrec: "Boğazın en alt kısmı (göğüs)",
    kalin: false, base: "h",
    forms: { isolated: "\uFEE9", final: "\uFEEA", initial: "\uFEEB", medial: "\uFEEC" }, joins: true,
    wordArabic: "هِلَالٌ", wordLatin: "Hilâl", wordMeaning: "hilal",
  },
  {
    id: "ye", name: "Ye", arName: "يَاء", glyph: "ي",
    tag: "İnce",
    note: "Elifbanın son harfi; ince bir “y” der, bazen de kelimeye “î, i” sesi katar.",
    mahrec: "Dil ortası",
    kalin: false, base: "y",
    forms: { isolated: "\uFEF1", final: "\uFEF2", initial: "\uFEF3", medial: "\uFEF4" }, joins: true,
    wordArabic: "يَدٌ", wordLatin: "Yed", wordMeaning: "el",
  },
];

export const letterById = (id: string): Letter =>
  LETTERS.find((l) => l.id === id) ?? LETTERS[0];

export const letterIndex = (id: string): number =>
  LETTERS.findIndex((l) => l.id === id);

/** Harekeli Arapça adı döndürür; bilinmeyen id için elif döner. */
export const arNameOf = (id: string): string => letterById(id).arName;
