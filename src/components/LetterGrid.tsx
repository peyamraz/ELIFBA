import type { Letter } from "../data/letters";
import { IconSpeaker, IconStar, Reveal, WaveBars } from "./Ornaments";
import type { VoiceState } from "./LetterDetail";

interface Props {
  letters: Letter[];
  selectedId: string;
  mastered: Set<string>;
  voice: VoiceState;
  onPick: (id: string) => void;
}

export default function LetterGrid({ letters, selectedId, mastered, voice, onPick }: Props) {
  return (
    <section aria-label="Harf haritası">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Harf Haritası</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ivory-100 mt-1">
            Yirmi Sekiz Harf, <span className="gold-sheen">Kur’an’ın Anahtarı</span>
          </h2>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-ivory-200/50">
          <IconStar className="w-3.5 h-3.5 text-gold-400" filled />
          <span>= öğrenildi</span>
        </div>
      </div>
      <p className="text-sm text-ivory-200/55 mb-5 -mt-2">
        Arapçada harfler sağdan sola yazılır ve okunur. Bir karta dokun: harf seçilir ve adı
        seslendirilir — dinlemek, öğrenmenin yarısıdır.
      </p>

      <div className="grid grid-cols-3 md:grid-cols-4 gap-2.5">
        {letters.map((l, i) => {
          const key = `letter:${l.id}`;
          const active = voice.key === key;
          const selected = selectedId === l.id;
          const done = mastered.has(l.id);
          return (
            <Reveal key={l.id} delay={(i % 4) * 45}>
              <button
                onClick={() => onPick(l.id)}
                aria-label={`${l.name} harfini seç ve dinle`}
                className={`group relative w-full aspect-[5/6] border text-center flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:-translate-y-1 active:scale-[0.97] ${
                  selected
                    ? "border-gold-400/80 bg-ink-700/70 shadow-[0_0_28px_rgba(212,175,90,0.22)]"
                    : done
                      ? "border-gold-600/40 bg-ink-850/70 hover:border-gold-500/60"
                      : "border-gold-500/12 bg-ink-850/60 hover:border-gold-500/50 hover:bg-ink-800/80"
                }`}
              >
                {done && (
                  <span className="absolute top-1.5 left-1.5 text-gold-400" title="Öğrenildi">
                    <IconStar className="w-3.5 h-3.5" filled />
                  </span>
                )}
                <span
                  className="absolute top-1.5 right-1.5 text-iznik-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Seslendiriliyor"
                >
                  {active && voice.status === "playing" ? (
                    <WaveBars className="h-3.5" />
                  ) : (
                    <IconSpeaker className="w-3.5 h-3.5" />
                  )}
                </span>
                <span
                  className={`arabic leading-none transition-all duration-300 ${
                    selected ? "text-[2.6rem] text-gold-200" : "text-[2.2rem] text-ivory-100 group-hover:text-gold-200"
                  } ${active ? "scale-110 text-gold-200" : ""}`}
                  lang="ar"
                >
                  {l.glyph}
                </span>
                <span className={`font-display font-semibold text-[11px] sm:text-xs tracking-wider ${selected ? "text-gold-300" : "text-ivory-200/85"}`}>
                  {l.name}
                </span>
                <span className="text-[9px] tracking-wide text-iznik-400/75 truncate max-w-[92%] px-1">{l.tag}</span>
                {active && voice.status === "loading" && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-ink-700 overflow-hidden">
                    <span className="block h-full w-1/3 bg-gold-400 animate-[shimmer_1s_linear_infinite]" />
                  </span>
                )}
              </button>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
