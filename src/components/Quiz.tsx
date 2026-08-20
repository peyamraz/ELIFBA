import { useEffect, useRef, useState, type ReactNode } from "react";
import { arNameOf, type Letter } from "../data/letters";
import {
  CornerFrame,
  IconArrowLeft,
  IconCheck,
  IconRepeat,
  IconSpeaker,
  IconStar,
  IconX,
  ProgressRing,
  StarEight,
  WaveBars,
} from "./Ornaments";
import type { VoiceState } from "./LetterDetail";

type QType = "glyph" | "name" | "sound";

interface Question {
  letter: Letter;
  type: QType;
  options: Letter[];
}

interface Props {
  letters: Letter[];
  best: number | null;
  masteredCount: number;
  voice: VoiceState;
  speak: (key: string, text: string) => void;
  /** ElevenLabs aktifken harfler Arapça adlarıyla telaffuz edilir */
  useArabic: boolean;
  onMasteredAdd: (ids: string[]) => void;
  onBest: (score: number) => void;
  onExit: () => void;
}

const QUESTION_COUNT = 10;

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const buildQuestions = (letters: Letter[]): Question[] => {
  const types: QType[] = ["glyph", "name", "sound"];
  return shuffle(letters)
    .slice(0, QUESTION_COUNT)
    .map((letter) => ({
      letter,
      type: types[Math.floor(Math.random() * types.length)],
      options: shuffle([
        letter,
        ...shuffle(letters.filter((l) => l.id !== letter.id)).slice(0, 3),
      ]),
    }));
};

const resultMessage = (score: number, total: number): string => {
  const r = score / total;
  if (r === 1) return "Kusursuz! Bir hat levhası kadar pürüzsüz.";
  if (r >= 0.8) return "Pek âlâ! Neredeyse eksiksiz bir meşk.";
  if (r >= 0.6) return "İyi gidiyorsun; biraz daha tekrar, biraz daha nur.";
  if (r >= 0.4) return "Eliften başlanır bu yol; acele yok.";
  return "Mürekkep taze, kâğıt hazır — bir daha dene.";
};

export default function Quiz({
  letters,
  best,
  masteredCount,
  voice,
  speak,
  onMasteredAdd,
  onBest,
  onExit,
  useArabic,
}: Props) {
  const sayOf = (l: Letter) =>
    useArabic ? `${arNameOf(l.id)}. ${l.wordArabic}.` : `${l.name}. ${l.wordLatin}.`;
  const [phase, setPhase] = useState<"intro" | "run" | "done">("intro");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [missed, setMissed] = useState<Letter[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const correctIdsRef = useRef<string[]>([]);
  const timerRef = useRef<number | null>(null);

  const q = questions[idx];

  const start = () => {
    setQuestions(buildQuestions(letters));
    setIdx(0);
    setPicked(null);
    setResults([]);
    setMissed([]);
    setStreak(0);
    setBestStreak(0);
    correctIdsRef.current = [];
    setPhase("run");
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // sesli soru gelince otomatik oku
  useEffect(() => {
    if (phase === "run" && q && q.type === "glyph" && !picked) {
      speak(`quiz:${idx}`, sayOf(q.letter));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, idx]);

  const answer = (opt: Letter) => {
    if (!q || picked) return;
    const ok = opt.id === q.letter.id;
    setPicked(opt.id);
    setResults((r) => [...r, ok]);
    if (ok) {
      correctIdsRef.current = [...correctIdsRef.current, q.letter.id];
      setStreak((s) => {
        const n = s + 1;
        setBestStreak((b) => Math.max(b, n));
        return n;
      });
    } else {
      setStreak(0);
      setMissed((m) => (m.some((x) => x.id === q.letter.id) ? m : [...m, q.letter]));
    }
    timerRef.current = window.setTimeout(() => {
      if (idx + 1 >= questions.length) {
        onMasteredAdd(correctIdsRef.current);
        onBest(correctIdsRef.current.length);
        setPhase("done");
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
      }
    }, 1200);
  };

  /* ---------------- giriş ---------------- */
  if (phase === "intro") {
    return (
      <CornerFrame className="max-w-2xl mx-auto border border-gold-500/15 bg-ink-850/70">
        <div className="p-8 sm:p-10 text-center animate-pop-in">
          <StarEight className="w-10 h-10 text-gold-500 mx-auto" />
          <p className="mt-4 text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Alıştırma Meydanı</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ivory-100 mt-2">
            Meşk Vakti: <span className="gold-sheen">10 Soru</span>
          </h2>
          <p className="mt-3 text-sm text-ivory-200/65 max-w-md mx-auto leading-relaxed">
            Sorular üç kılıktan gelir: kimi sesiyle, kimi suretiyle, kimi sesi verdiği harfle sorar.
            Harfler Arapça adlarıyla (أَلِفْ، بَاء…) okunur; doğru bildiklerin harf haritasında
            yıldıza dönüşür.
          </p>

          <div className="mt-6 grid sm:grid-cols-3 gap-2.5 text-left">
            {[
              { t: "Dinle & Bul", d: "Harfin adı okunur, doğru sureti seçersin." },
              { t: "Sureti Tanı", d: "Harf gösterilir, adını seçersin." },
              { t: "Sesi Eşle", d: "Bir ses verilir, o sesi veren harfi bulursun." },
            ].map((k) => (
              <div key={k.t} className="border border-gold-500/12 bg-ink-900/60 p-4 hover:border-gold-500/40 transition-colors">
                <p className="font-display text-sm font-bold text-gold-300">{k.t}</p>
                <p className="mt-1 text-xs text-ivory-200/60 leading-relaxed">{k.d}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-center gap-5 text-xs text-ivory-200/60">
            <span className="inline-flex items-center gap-1.5">
              <IconStar className="w-3.5 h-3.5 text-gold-400" filled /> {masteredCount} harf öğrenildi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <IconCheck className="w-3.5 h-3.5 text-iznik-400" /> En iyi: {best != null ? `${best}/10` : "—"}
            </span>
          </div>

          <div className="mt-7 flex items-center justify-center gap-3 flex-wrap">
            <button
              onClick={start}
              className="px-8 py-3.5 bg-gold-500 hover:bg-gold-300 text-ink-950 font-display font-bold tracking-[0.2em] uppercase text-sm shadow-[0_0_28px_rgba(212,175,90,0.3)] hover:shadow-[0_0_40px_rgba(240,212,136,0.45)] active:scale-95 transition-all pulse-ring"
            >
              Meşke Başla
            </button>
            <button
              onClick={onExit}
              className="px-6 py-3.5 border border-gold-500/25 text-gold-300/85 hover:border-gold-500/60 hover:text-gold-300 text-sm font-semibold tracking-wide inline-flex items-center gap-2 active:scale-95 transition-all"
            >
              <IconArrowLeft className="w-4 h-4" /> Harflere Dön
            </button>
          </div>
        </div>
      </CornerFrame>
    );
  }

  /* ---------------- sonuç ---------------- */
  if (phase === "done") {
    const score = correctIdsRef.current.length;
    const pct = score / QUESTION_COUNT;
    return (
      <CornerFrame className="max-w-2xl mx-auto border border-gold-500/15 bg-ink-850/70">
        <div className="p-8 sm:p-10 text-center animate-pop-in">
          <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Meşk Bitti</p>
          <div className="mt-5 flex justify-center text-gold-300">
            <ProgressRing
              value={pct}
              size={140}
              stroke={7}
              label={
                <div>
                  <p className="font-display text-4xl font-bold text-ivory-100">{score}</p>
                  <p className="text-[10px] tracking-[0.25em] text-ivory-200/50 uppercase">/ {QUESTION_COUNT}</p>
                </div>
              }
            />
          </div>
          <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-ivory-100">{resultMessage(score, QUESTION_COUNT)}</h2>
          <p className="mt-2 text-xs text-ivory-200/55">
            En uzun seri: <span className="text-gold-300 font-semibold">{bestStreak}</span> · Doğru bildiklerin harf haritasına yıldız olarak işlendi.
          </p>

          {missed.length > 0 && (
            <div className="mt-6">
              <p className="text-[10px] font-bold tracking-[0.3em] text-mercan-300/80 uppercase">Tekrar Dinle</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {missed.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => speak(`missed:${l.id}`, sayOf(l))}
                    className="inline-flex items-center gap-2 px-3.5 py-2 border border-mercan-400/35 bg-mercan-500/10 hover:bg-mercan-500/20 hover:border-mercan-400/70 transition-all active:scale-95"
                  >
                    <span className="arabic text-xl text-ivory-100" lang="ar">{l.glyph}</span>
                    <span className="text-xs font-semibold text-ivory-200/85">{l.name}</span>
                    <IconSpeaker className="w-3.5 h-3.5 text-mercan-300" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
            <button
              onClick={start}
              className="inline-flex items-center gap-2 px-7 py-3 bg-gold-500 hover:bg-gold-300 text-ink-950 font-display font-bold tracking-[0.18em] uppercase text-sm active:scale-95 transition-all shadow-[0_0_26px_rgba(212,175,90,0.3)]"
            >
              <IconRepeat className="w-4 h-4" /> Yeni Meşk
            </button>
            <button
              onClick={onExit}
              className="px-6 py-3 border border-gold-500/25 text-gold-300/85 hover:border-gold-500/60 text-sm font-semibold tracking-wide active:scale-95 transition-all"
            >
              Harflere Dön
            </button>
          </div>
        </div>
      </CornerFrame>
    );
  }

  /* ---------------- soru ---------------- */
  if (!q) return null;
  const score = results.filter(Boolean).length;

  return (
    <div className="max-w-2xl mx-auto">
      {/* ilerleme noktaları */}
      <div className="flex items-center justify-center gap-2 mb-5">
        {questions.map((_, i) => {
          const r = results[i];
          return (
            <span
              key={i}
              className={`h-2 w-2 rotate-45 transition-all duration-300 ${
                i === idx && r === undefined
                  ? "bg-gold-400 scale-125 pulse-ring"
                  : r === true
                    ? "bg-iznik-400"
                    : r === false
                      ? "bg-mercan-400"
                      : "bg-ink-600"
              }`}
            />
          );
        })}
        <span className="ml-3 text-[10px] font-bold tracking-[0.25em] text-ivory-200/50 uppercase">
          {idx + 1} / {questions.length}
        </span>
        {streak > 1 && (
          <span className="ml-1 px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase text-gold-300 border border-gold-500/40 bg-gold-500/10">
            Seri {streak}
          </span>
        )}
      </div>

      <CornerFrame className="border border-gold-500/15 bg-ink-850/70" key={idx}>
        <div className="p-7 sm:p-9 animate-pop-in">
          {/* soru kökü */}
          <div className="text-center">
            {q.type === "glyph" && (
              <>
                <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Dinle &amp; Bul</p>
                <p className="mt-2 text-sm text-ivory-200/70">Sesi duyulan harfin suretini seç.</p>
                <button
                  onClick={() => speak(`quiz:${idx}`, sayOf(q.letter))}
                  className="mt-4 inline-flex items-center gap-3 px-6 py-3 border border-gold-500/30 bg-gold-500/10 text-gold-200 hover:bg-gold-500/20 hover:border-gold-500/60 transition-all active:scale-95"
                >
                  {voice.key === `quiz:${idx}` && voice.status === "playing" ? (
                    <WaveBars />
                  ) : voice.key === `quiz:${idx}` && voice.status === "loading" ? (
                    <span className="block h-4 w-4 rounded-full border-2 border-gold-300/30 border-t-gold-300 spin-slow" />
                  ) : (
                    <IconSpeaker />
                  )}
                  <span className="font-display text-sm font-bold tracking-[0.2em] uppercase">Sesi Tekrar Dinle</span>
                </button>
              </>
            )}
            {q.type === "name" && (
              <>
                <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Sureti Tanı</p>
                <p className="mt-2 text-sm text-ivory-200/70">Bu harfin adı ne?</p>
                <div className="mt-3 arabic glyph-illumined text-8xl leading-none" lang="ar">{q.letter.glyph}</div>
              </>
            )}
            {q.type === "sound" && (
              <>
                <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Sesi Eşle</p>
                <p className="mt-2 text-sm text-ivory-200/70">Bu sesi hangi harf verir?</p>
                <p className="mt-3 font-display text-5xl sm:text-6xl font-bold gold-sheen">{q.letter.sound}</p>
              </>
            )}
          </div>

          {/* şıklar */}
          <div className={`mt-8 grid gap-3 ${q.type === "name" ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"}`}>
            {q.options.map((opt) => {
              let cls = "border-gold-500/15 bg-ink-900/60 hover:border-gold-400/60 hover:bg-ink-800 hover:-translate-y-0.5";
              let badge: ReactNode = null;
              if (picked) {
                if (opt.id === q.letter.id) {
                  cls = "border-iznik-400 bg-iznik-600/15 text-iznik-200 shadow-[0_0_24px_rgba(88,196,187,0.25)]";
                  badge = (
                    <span className="absolute top-1.5 right-1.5 text-iznik-300">
                      <IconCheck className="w-4 h-4" />
                    </span>
                  );
                } else if (opt.id === picked) {
                  cls = "border-mercan-400 bg-mercan-500/10 animate-shake";
                  badge = (
                    <span className="absolute top-1.5 right-1.5 text-mercan-300">
                      <IconX className="w-4 h-4" />
                    </span>
                  );
                } else {
                  cls = "border-gold-500/10 bg-ink-900/40 opacity-35";
                }
              }
              return (
                <button
                  key={opt.id}
                  onClick={() => answer(opt)}
                  disabled={!!picked}
                  className={`relative border-2 py-5 flex items-center justify-center transition-all duration-300 active:scale-95 disabled:cursor-default ${cls}`}
                >
                  {badge}
                  {q.type === "name" ? (
                    <span className="font-display text-lg sm:text-xl font-bold text-ivory-100">{opt.name}</span>
                  ) : (
                    <span className="arabic text-5xl text-ivory-100 leading-none" lang="ar">{opt.glyph}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between text-[11px] tracking-widest uppercase text-ivory-200/45">
            <span>Doğru: <b className="text-iznik-300">{score}</b></span>
            <span>Yanlış: <b className="text-mercan-300">{results.length - score}</b></span>
          </div>
        </div>
      </CornerFrame>
    </div>
  );
}
