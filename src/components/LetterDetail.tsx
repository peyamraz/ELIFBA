import type { Letter } from "../data/letters";
import { arNameOf } from "../data/letters";
import {
  CornerFrame,
  IconArrowLeft,
  IconArrowRight,
  IconSpeaker,
  IconStar,
  Reveal,
  Separator,
  WaveBars,
} from "./Ornaments";

export interface VoiceState {
  key: string | null;
  status: "idle" | "loading" | "playing";
}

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
    : `${letter.name}. ${letter.wordLatin} — ${letter.wordMeaning}.`;
  const wordSay = useArabic ? letter.wordArabic : letter.wordLatin;
  const isActive = voice.key === letterKey;
  const isWordActive = voice.key === wordKey;
  const forms: [string, string][] = [
    ["Başta", letter.forms.initial ?? "—"],
    ["Ortada", letter.forms.medial ?? "—"],
    ["Sonda", letter.forms.final ?? "—"],
    ["Yalnız", letter.forms.isolated],
  ];

  return (
    <Reveal key={letter.id}>
      <CornerFrame className="border border-gold-500/20 bg-ink-850/80">
        <div className="p-6 sm:p-8">
          {/* başlık satırı */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">
                Harf {String(index + 1).padStart(2, "0")} / {total}
              </p>
              <div className="mt-1.5 flex items-center gap-3 flex-wrap">
                <h2 className="font-display text-3xl font-bold text-ivory-100">{letter.name}</h2>
                <span className="arabic text-xl text-gold-300/90" lang="ar">
                  {arNameOf(letter.id)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={onPrev} aria-label="Önceki harf" title="Önceki harf" className="p-2 border border-gold-500/20 text-gold-300 hover:bg-gold-500/10 hover:border-gold-500/50 active:scale-90 transition-all">
                <IconArrowRight className="w-4 h-4" />
              </button>
              <button onClick={onNext} aria-label="Sonraki harf" title="Sonraki harf" className="p-2 border border-gold-500/20 text-gold-300 hover:bg-gold-500/10 hover:border-gold-500/50 active:scale-90 transition-all">
                <IconArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          <span className="mt-2 inline-block px-2.5 py-1 text-[10px] font-bold tracking-[0.22em] uppercase border border-iznik-500/40 bg-iznik-600/10 text-iznik-200">
            {letter.tag}
          </span>

          {/* büyük harf levhası */}
          <div className="mt-5">
            <button
              onClick={() => speak(letterKey, letterSay)}
              key={letter.id}
              title="Harfi dinle"
              className={`relative w-full aspect-[4/3] border flex items-center justify-center group overflow-hidden transition-all ${
                isActive
                  ? "border-gold-400/70 bg-ink-800 pulse-ring"
                  : "border-gold-500/15 bg-ink-900/70 hover:border-gold-500/45 hover:bg-ink-800/70"
              }`}
            >
              <span
                className={`arabic select-none transition-all duration-500 glyph-illumined leading-none ${
                  isActive ? "text-[7.5rem] scale-105" : "text-[7rem] group-hover:scale-[1.04] group-hover:text-gold-100"
                }`}
                lang="ar"
              >
                {letter.glyph}
              </span>
              <span className="absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-gold-500/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-ink-950/60 to-transparent" />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-gold-300/90 bg-ink-950/70 border border-gold-500/25 px-3 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                {isActive && voice.status === "playing" ? <WaveBars /> : <IconSpeaker className="w-3.5 h-3.5" />}
                {isActive ? "Okunuyor" : "Dinle"}
              </span>
            </button>
          </div>

          {/* eylemler */}
          <div className="mt-4 flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => speak(letterKey, letterSay)}
              className={`group inline-flex items-center gap-3 px-6 py-3 font-display font-bold tracking-[0.18em] uppercase text-sm transition-all active:scale-95 ${
                isActive
                  ? "bg-gold-300 text-ink-950 shadow-[0_0_26px_rgba(240,212,136,0.4)]"
                  : "bg-gold-500 hover:bg-gold-300 text-ink-950 shadow-[0_0_18px_rgba(212,175,90,0.25)]"
              }`}
            >
              {isActive && voice.status === "playing" ? (
                <>
                  <WaveBars /> Okunuyor — durdur
                </>
              ) : isActive ? (
                <>
                  <IconSpeaker className="w-4 h-4 spin-slow" /> Yükleniyor
                </>
              ) : (
                <>
                  <IconSpeaker /> Dinle
                </>
              )}
            </button>
            <button
              onClick={onToggleMastered}
              className={`inline-flex items-center gap-2.5 px-5 py-3 border text-sm font-semibold tracking-wide transition-all active:scale-95 ${
                isMastered
                  ? "border-gold-400/70 bg-gold-500/15 text-gold-200"
                  : "border-ink-600 text-ivory-200/70 hover:border-gold-500/50 hover:text-gold-200"
              }`}
            >
              <IconStar className="w-4 h-4" filled={isMastered} />
              {isMastered ? "Öğrenildi" : "Öğrendim de"}
            </button>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ivory-200/70">{letter.note}</p>

          {/* mahreç */}
          <div className="mt-4 flex items-start gap-2.5 border border-ink-600/60 bg-ink-900/50 px-4 py-3">
            <svg viewBox="0 0 24 24" className="w-4 h-4 mt-0.5 shrink-0 text-mercan-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2a7 7 0 0 0-5 11.9c.6.6 1 1.3 1 2.1h8c0-.8.4-1.5 1-2.1A7 7 0 0 0 12 2Z" />
              <path d="M10 19h4M10.5 21.5h3" />
            </svg>
            <p className="text-xs leading-relaxed text-ivory-200/65">
              <span className="font-bold tracking-[0.18em] uppercase text-mercan-300 text-[10px]">Mahreç</span>
              <span className="block mt-0.5">Ses {letter.mahrec.toLowerCase()}inden çıkar.</span>
            </p>
          </div>

          <Separator className="my-5" />

          {/* yazılış biçimleri */}
          <div>
            <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Yazılış Biçimleri</p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {forms.map(([label, g]) => (
                <div
                  key={label}
                  className="border border-gold-500/10 bg-ink-900/50 px-2 py-3 text-center transition-colors hover:border-gold-500/40"
                >
                  <span className="arabic block text-3xl text-ivory-100 leading-tight" lang="ar">
                    {g}
                  </span>
                  <span className="block mt-1.5 text-[10px] tracking-[0.18em] uppercase text-ivory-200/50">
                    {label}
                  </span>
                </div>
              ))}
            </div>
            {!letter.joins && (
              <p className="mt-2 text-[11px] text-ivory-200/45 italic">
                Bu harf yalnızca kendinden öncekine bağlanır; arkasındaki harfi elinden tutmaz.
              </p>
            )}
          </div>

          {/* örnek kelime */}
          <div className="mt-5 border border-gold-500/15 bg-gradient-to-b from-ink-800/80 to-ink-850/80 px-5 py-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.32em] text-gold-400/80 uppercase">Örnek Kelime</p>
              <div className="mt-1 flex items-baseline gap-3 flex-wrap">
                <span className="arabic text-4xl text-ivory-100 leading-snug" lang="ar">
                  {letter.wordArabic}
                </span>
                <span className="text-sm font-display font-bold text-gold-300">{letter.wordLatin}</span>
                <span className="text-xs text-ivory-200/55">“{letter.wordMeaning}”</span>
              </div>
            </div>
            <button
              onClick={() => speak(wordKey, wordSay)}
              aria-label={`${letter.wordLatin} kelimesini dinle`}
              className={`shrink-0 p-3 border transition-all active:scale-90 ${
                isWordActive
                  ? "border-iznik-400/70 text-iznik-200 bg-iznik-600/10"
                  : "border-gold-500/25 text-gold-300 hover:bg-gold-500/10 hover:border-gold-500/60"
              }`}
            >
              {isWordActive ? <WaveBars /> : <IconSpeaker className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </CornerFrame>
    </Reveal>
  );
}
