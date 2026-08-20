import { arNameOf, type Letter } from "../data/letters";
import {
  CornerFrame,
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconSpeaker,
  IconStar,
  Separator,
  StarEight,
  WaveBars,
} from "./Ornaments";

export type VoiceState = { key: string | null; status: "idle" | "loading" | "playing" };

interface Props {
  letter: Letter;
  index: number;
  total: number;
  isMastered: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggleMastered: () => void;
  speak: (key: string, text: string) => void;
  voice: VoiceState;
  /** ElevenLabs aktifken harf, Arapça adıyla telaffuz edilir */
  useArabic: boolean;
}

export default function LetterDetail({
  letter,
  index,
  total,
  isMastered,
  onPrev,
  onNext,
  onToggleMastered,
  speak,
  voice,
  useArabic,
}: Props) {
  const letterKey = `letter:${letter.id}`;
  const wordKey = `word:${letter.id}`;
  const letterSay = useArabic
    ? `${arNameOf(letter.id)}. ${letter.wordArabic}.`
    : `${letter.name}. ${letter.wordLatin}.`;
  const wordSay = useArabic ? letter.wordArabic : letter.wordLatin;
  const isLetterActive = voice.key === letterKey;
  const isWordActive = voice.key === wordKey;

  const forms: { label: string; glyph: string }[] = [];
  if (letter.forms.initial) forms.push({ label: "Başta", glyph: letter.forms.initial });
  if (letter.forms.medial) forms.push({ label: "Ortada", glyph: letter.forms.medial });
  if (letter.forms.final) forms.push({ label: "Sonda", glyph: letter.forms.final });
  forms.push({ label: "Yalın", glyph: letter.forms.isolated });

  return (
    <CornerFrame className="border border-gold-500/15 bg-ink-850/70 backdrop-blur-[2px]">
      <div className="p-6 sm:p-8">
        {/* üst şerit */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Ders Levhası</p>
            <p className="font-display text-sm text-gold-300/80 mt-1">
              Harf {String(index + 1).padStart(2, "0")} <span className="text-gold-500/40">/</span> {total}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onPrev}
              aria-label="Önceki harf"
              className="p-2.5 border border-gold-500/20 text-gold-300 hover:bg-gold-500/10 hover:border-gold-500/50 active:scale-90 transition-all"
            >
              <IconArrowLeft />
            </button>
            <button
              onClick={onNext}
              aria-label="Sonraki harf"
              className="p-2.5 border border-gold-500/20 text-gold-300 hover:bg-gold-500/10 hover:border-gold-500/50 active:scale-90 transition-all"
            >
              <IconArrowRight />
            </button>
          </div>
        </div>

        {/* büyük harf sahnesi */}
        <div className="relative mt-4 flex items-center justify-center min-h-[240px] sm:min-h-[280px]">
          <StarEight className="absolute w-52 h-52 text-gold-500/10 rotate-12" />
          <span
            aria-hidden="true"
            className="absolute arabic text-[16rem] leading-none text-iznik-500/[0.06] select-none"
          >
            {letter.glyph}
          </span>
          <button
            key={letter.id}
            onClick={() => speak(letterKey, letterSay)}
            title="Harfi dinle"
            className="animate-pop-in cursor-pointer focus:outline-none"
          >
            <span
              className="block arabic glyph-illumined animate-floaty text-[9rem] sm:text-[11.5rem] leading-none hover:scale-[1.04] active:scale-95 transition-transform duration-300"
              lang="ar"
            >
              {letter.glyph}
            </span>
          </button>
          {isLetterActive && (
            <div className="absolute bottom-1 text-gold-300">
              {voice.status === "loading" ? (
                <span className="block h-4 w-4 rounded-full border-2 border-gold-300/30 border-t-gold-300 spin-slow" />
              ) : (
                <WaveBars />
              )}
            </div>
          )}
        </div>

        {/* ad + ses + ebced */}
        <div className="mt-2 text-center">
          <h2 className="font-display text-4xl sm:text-5xl font-bold gold-sheen tracking-wide">{letter.name}</h2>
          <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
            <span className="px-3 py-1 text-xs font-semibold tracking-widest uppercase text-iznik-300 border border-iznik-500/40 bg-iznik-600/10">
              Ses · {letter.sound}
            </span>
            {letter.ebced != null && (
              <span className="px-3 py-1 text-xs font-semibold tracking-widest text-gold-300/90 border border-gold-500/25 bg-gold-500/5">
                Ebced · {letter.ebced}
              </span>
            )}
          </div>
          <p className="mt-4 max-w-md mx-auto text-sm leading-relaxed text-ivory-200/70">{letter.note}</p>
        </div>

        {/* kontroller */}
        <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
          <button
            onClick={() => speak(letterKey, letterSay)}
            className={`group inline-flex items-center gap-3 px-6 py-3 font-display font-bold tracking-[0.18em] uppercase text-sm transition-all active:scale-95 ${
              isLetterActive
                ? "bg-gold-300 text-ink-950 shadow-[0_0_34px_rgba(240,212,136,0.4)]"
                : "bg-gold-500 text-ink-950 hover:bg-gold-300 shadow-[0_0_24px_rgba(212,175,90,0.25)] hover:shadow-[0_0_34px_rgba(240,212,136,0.4)]"
            }`}
          >
            {voice.status === "loading" && isLetterActive ? (
              <span className="h-4 w-4 rounded-full border-2 border-ink-950/30 border-t-ink-950 spin-slow" />
            ) : isLetterActive ? (
              <WaveBars />
            ) : (
              <IconSpeaker className="w-5 h-5 group-hover:scale-110 transition-transform" />
            )}
            {isLetterActive ? "Dur" : "Dinle"}
          </button>
          <button
            onClick={onToggleMastered}
            className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold tracking-wide transition-all active:scale-95 border ${
              isMastered
                ? "border-iznik-400/60 bg-iznik-600/15 text-iznik-300"
                : "border-gold-500/25 text-gold-300/80 hover:border-gold-500/60 hover:text-gold-300"
            }`}
          >
            {isMastered ? <IconCheck className="w-4 h-4" /> : <IconStar className="w-4 h-4" />}
            {isMastered ? "Öğrenildi" : "Öğrendim de"}
          </button>
        </div>

        <Separator className="my-7" />

        {/* biçimler */}
        <div>
          <p className="text-[10px] font-bold tracking-[0.32em] text-gold-400/70 uppercase text-center">
            Harfin Biçimleri
          </p>
          <div className={`mt-4 grid gap-2 ${forms.length >= 4 ? "grid-cols-4" : "grid-cols-2 max-w-xs mx-auto"}`}>
            {forms.map((f) => (
              <div
                key={f.label}
                className="group border border-gold-500/12 bg-ink-900/60 px-2 py-3 text-center hover:border-gold-500/45 hover:bg-ink-800 transition-colors"
              >
                <span className="arabic block text-3xl sm:text-4xl text-ivory-100 group-hover:text-gold-200 transition-colors leading-snug" lang="ar" dir="rtl">
                  {f.glyph}
                </span>
                <span className="mt-1.5 block text-[10px] tracking-[0.22em] uppercase text-iznik-400/80">{f.label}</span>
              </div>
            ))}
          </div>
          {!letter.joins && (
            <p className="mt-3 text-center text-xs text-ivory-200/50 italic">
              Bu harf kendinden sonra gelene bağlanmaz; kelimeyi yarıda keser.
            </p>
          )}
        </div>

        <Separator className="my-7" />

        {/* örnek kelime */}
        <div className="flex items-center justify-between gap-4 border border-gold-500/12 bg-ink-900/60 px-5 py-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.32em] text-gold-400/70 uppercase">Örnek Kelime</p>
            <div className="mt-1.5 flex items-baseline gap-3">
              <span className="arabic text-3xl text-gold-200" lang="ar">
                {letter.wordArabic}
              </span>
              <span className="font-display text-lg text-ivory-200">{letter.wordLatin}</span>
            </div>
          </div>
          <button
            onClick={() => speak(wordKey, wordSay)}
            aria-label={`${letter.wordLatin} kelimesini dinle`}
            className={`p-3 border transition-all active:scale-90 ${
              isWordActive
                ? "border-iznik-400/70 text-iznik-300 bg-iznik-600/10"
                : "border-gold-500/25 text-gold-300 hover:bg-gold-500/10 hover:border-gold-500/60"
            }`}
          >
            {voice.status === "loading" && isWordActive ? (
              <span className="block h-5 w-5 rounded-full border-2 border-gold-300/30 border-t-gold-300 spin-slow" />
            ) : isWordActive ? (
              <WaveBars />
            ) : (
              <IconSpeaker />
            )}
          </button>
        </div>
      </div>
    </CornerFrame>
  );
}
