import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Letter } from "../data/letters";
import { arNameOf } from "../data/letters";
import { HAREKELER, harekeById, harekeli } from "../data/harekeler";
import {
  CornerFrame,
  IconArrowLeft,
  IconArrowRight,
  IconRepeat,
  IconStar,
  ProgressRing,
  Reveal,
  StarEight,
  WaveBars,
} from "./Ornaments";
import type { VoiceState } from "./LetterDetail";

type QType = "glyph" | "listen" | "sound" | "hareke";

interface Question {
  id: number;
  type: QType;
  letter: Letter;
  options: Letter[];
  /** hareke sorusu için işaret kimliği */
  mark?: string;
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

const pickOptions = (letters: Letter[], target: Letter, n = 4): Letter[] => {
  const others = letters.filter((l) => l.id !== target.id);
  const opts = [target];
  while (opts.length < n && others.length) {
    const i = Math.floor(Math.random() * others.length);
    opts.push(others.splice(i, 1)[0]);
  }
  return opts.sort(() => Math.random() - 0.5);
};

const FORM_MARKS = ["ustun", "esre", "otre", "cezm"];

const makeQuestions = (letters: Letter[]): Question[] => {
  const types: QType[] = ["glyph", "listen", "sound", "hareke"];
  const pool = [...letters].sort(() => Math.random() - 0.5).slice(0, 10);
  const harekePool = pool.filter((l) => l.id !== "elif");
  return pool.map((letter, i) => {
    const type = types[i % types.length];
    if (type === "hareke" && harekePool.length > 3) {
      const mark = FORM_MARKS[Math.floor(Math.random() * FORM_MARKS.length)];
      return { id: i + 1, type, letter, options: [letter], mark };
    }
    const effective: QType = type === "hareke" ? "glyph" : type;
    return { id: i + 1, type: effective, letter, options: pickOptions(letters, letter) };
  });
};

const typeLabel: Record<QType, string> = {
  glyph: "Dinle & Bul",
  listen: "Sureti Tanı",
  sound: "Sesi Eşle",
  hareke: "Harekeyi Yakala",
};

export default function Quiz({
  letters,
  best,
  masteredCount,
  voice,
  speak,
  useArabic,
  onMasteredAdd,
  onBest,
  onExit,
}: Props) {
  const sayOf = (l: Letter) =>
    useArabic ? `${arNameOf(l.id)}. ${l.wordArabic}.` : `${l.name}. ${l.wordLatin} — ${l.wordMeaning}.`;

  const [phase, setPhase] = useState<"intro" | "run" | "done">("intro");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const timeouts = useRef<number[]>([]);

  const q = questions[idx];
  const total = questions.length;

  useEffect(() => () => timeouts.current.forEach((t) => window.clearTimeout(t)), []);

  // sesli soru gelince otomatik oku
  useEffect(() => {
    if (phase === "run" && q && (q.type === "glyph" || q.type === "hareke") && !picked) {
      const text =
        q.type === "hareke"
          ? useArabic
            ? `${q.letter.glyph}${harekeById(q.mark ?? "ustun").mark}`
            : harekeli(q.letter, harekeById(q.mark ?? "ustun")).tr
          : useArabic
            ? arNameOf(q.letter.id)
            : q.letter.name;
      speak(`quiz:${q.id}`, text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, q, picked]);

  const start = () => {
    setQuestions(makeQuestions(letters));
    setIdx(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setWrongIds([]);
    setPicked(null);
    setPhase("run");
  };

  const answer = (isCorrect: boolean, pickedId: string) => {
    if (picked || !q) return;
    setPicked(pickedId);
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((s) => {
        const ns = s + 1;
        setBestStreak((b) => Math.max(b, ns));
        return ns;
      });
    } else {
      setStreak(0);
      setWrongIds((w) => (w.includes(q.letter.id) ? w : [...w, q.letter.id]));
    }
    const t = window.setTimeout(() => {
      if (idx + 1 >= total) {
        setPhase("done");
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
      }
    }, 800);
    timeouts.current.push(t);
  };

  const choose = (opt: Letter) => answer(opt.id === q?.letter.id, opt.id);
  const chooseMark = (mid: string) => answer(mid === q?.mark, mid);

  const finalize = () => {
    onBest(score);
    const okIds = questions
      .filter((qq) => !wrongIds.includes(qq.letter.id))
      .map((qq) => qq.letter.id);
    onMasteredAdd([...new Set(okIds)]);
  };
  useEffect(() => {
    if (phase === "done") finalize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  /* ---------------- giriş ekranı ---------------- */
  if (phase === "intro") {
    return (
      <div className="max-w-2xl mx-auto text-center py-10">
        <Reveal>
          <StarEight className="w-10 h-10 text-gold-500 mx-auto" />
          <p className="mt-4 text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Alıştırma Meydanı</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ivory-100 mt-2">
            Meşk Vakti: <span className="gold-sheen">10 Soru</span>
          </h2>
          <p className="mt-3 text-sm text-ivory-200/65 max-w-md mx-auto leading-relaxed">
            Sorular dört kılıktan gelir: kimi sesiyle, kimi suretiyle, kimi adı verilen harfle,
            kimi harekesiyle sorar. Harfler Arapça adlarıyla (أَلِفْ، بَاء…) okunur; doğru
            bildiklerin harf haritasında yıldıza dönüşür.
          </p>
        </Reveal>
        <Reveal delay={120}>
          <div className="mt-7 flex items-center justify-center gap-8">
            <div className="text-center">
              <p className="font-display text-3xl font-bold text-gold-300">{masteredCount}</p>
              <p className="text-[10px] tracking-[0.25em] uppercase text-ivory-200/50 mt-1">Öğrenilen Harf</p>
            </div>
            <span className="block w-px h-12 bg-gold-500/25" aria-hidden="true" />
            <div className="text-center">
              <p className="font-display text-3xl font-bold text-iznik-300">{best ?? "—"}</p>
              <p className="text-[10px] tracking-[0.25em] uppercase text-ivory-200/50 mt-1">En İyi Skor</p>
            </div>
          </div>
          <button
            onClick={start}
            className="mt-8 inline-flex items-center gap-3 px-8 py-3.5 bg-gold-500 hover:bg-gold-300 text-ink-950 font-display font-bold tracking-[0.2em] uppercase text-sm shadow-[0_0_26px_rgba(212,175,90,0.3)] hover:shadow-[0_0_36px_rgba(240,212,136,0.45)] active:scale-95 transition-all"
          >
            <IconStar filled /> Meşke Başla
          </button>
        </Reveal>
      </div>
    );
  }

  /* ---------------- bitiş ekranı ---------------- */
  if (phase === "done") {
    const ratio = total ? score / total : 0;
    const verdict =
      ratio === 1
        ? "Kusursuz! Bütün harfler yerine oturdu."
        : ratio >= 0.7
          ? "Maşallah! Elifba yolunda sağlam adımlar."
          : ratio >= 0.4
            ? "Güzel gidiyorsun; biraz daha meşk gerekir."
            : "Zorlanmak ayıp değil — elifba sabır işidir.";
    const missed = wrongIds.map((id) => letters.find((l) => l.id === id)!).filter(Boolean);
    return (
      <div className="max-w-2xl mx-auto text-center py-8">
        <Reveal>
          <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">Meşk Bitti</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ivory-100 mt-2">Sonuç Levhası</h2>
        </Reveal>
        <Reveal delay={100}>
          <div className="mt-6 flex justify-center text-gold-400">
            <ProgressRing value={ratio} size={148} stroke={8} label={
              <span className="text-center">
                <span className="block font-display text-4xl font-black text-ivory-100">{score}</span>
                <span className="block text-[11px] tracking-[0.25em] text-ivory-200/60 uppercase mt-1">/ {total}</span>
              </span>
            } />
          </div>
          <p className="mt-5 text-sm text-ivory-200/75">{verdict}</p>
          <p className="mt-1 text-xs text-ivory-200/50">
            En uzun seri: <span className="text-gold-300 font-bold">{bestStreak}</span>
            {best != null && score > best && <span className="text-iznik-300 font-bold"> — yeni rekor!</span>}
          </p>
        </Reveal>

        {missed.length > 0 && (
          <Reveal delay={200}>
            <div className="mt-7 text-left">
              <p className="text-[10px] font-bold tracking-[0.32em] text-mercan-300 uppercase">Tekrar Dinle</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {missed.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => speak(`missed:${l.id}`, sayOf(l))}
                    className="inline-flex items-center gap-2 px-3.5 py-2 border border-mercan-400/35 bg-mercan-500/10 hover:bg-mercan-500/20 hover:border-mercan-400/70 transition-all active:scale-95"
                  >
                    <span className="arabic text-xl text-ivory-100" lang="ar">{l.glyph}</span>
                    <span className="text-xs font-semibold text-ivory-200/85">{l.name}</span>
                    {voice.key === `missed:${l.id}` ? <WaveBars className="h-3 text-mercan-300" /> : <IconStar className="w-3 h-3 text-mercan-300" />}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        )}

        <Reveal delay={280}>
          <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
            <button
              onClick={start}
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-gold-500 hover:bg-gold-300 text-ink-950 font-display font-bold tracking-[0.18em] uppercase text-sm active:scale-95 transition-all"
            >
              <IconRepeat /> Yeniden Dene
            </button>
            <button
              onClick={onExit}
              className="inline-flex items-center gap-2.5 px-6 py-3 border border-gold-500/30 text-gold-200 hover:bg-gold-500/10 font-display font-bold tracking-[0.18em] uppercase text-sm active:scale-95 transition-all"
            >
              <IconArrowRight className="w-4 h-4" /> Harflere Dön
            </button>
          </div>
        </Reveal>
      </div>
    );
  }

  /* ---------------- soru ekranı ---------------- */
  if (!q) return null;
  const correct = picked === q.letter.id;
  const qKey = `quiz:${q.id}`;
  const listening = voice.key === qKey;
  const harekeMark = q.mark
    ? HAREKELER.find((h) => h.id === q.mark)
    : undefined;
  const harekeOptions = q.type === "hareke"
    ? FORM_MARKS.map((mid) => ({
        mid,
        name: HAREKELER.find((h) => h.id === mid)?.name ?? mid,
        ar: harekeli(q.letter, HAREKELER.find((h) => h.id === mid)!).ar,
      }))
    : [];

  return (
    <div className="max-w-3xl mx-auto">
      {/* ilerleme */}
      <div className="flex items-center justify-between gap-4">
        <button onClick={onExit} className="text-[11px] font-bold tracking-[0.22em] uppercase text-ivory-200/50 hover:text-gold-300 transition-colors inline-flex items-center gap-2">
          <IconArrowRight className="w-3.5 h-3.5" /> Çık
        </button>
        <div className="flex-1 flex items-center justify-center gap-1.5" aria-label={`Soru ${idx + 1} / ${total}`}>
          {questions.map((qq, i) => (
            <span
              key={qq.id}
              className={`h-1.5 transition-all duration-300 ${
                i < idx
                  ? "w-4 bg-gold-500"
                  : i === idx
                    ? "w-8 bg-gold-300 shadow-[0_0_10px_rgba(240,212,136,0.7)]"
                    : "w-4 bg-ink-600"
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          {streak >= 2 && (
            <span className="text-gold-300 inline-flex items-center gap-1 animate-pop-in">
              <IconStar filled className="w-3.5 h-3.5" /> {streak} seri
            </span>
          )}
          <span className="text-ivory-200/70 font-display tracking-wider">{score} / {total}</span>
        </div>
      </div>

      <CornerFrame key={q.id} className="mt-6 border border-gold-500/20 bg-ink-850/80 animate-pop-in">
        <div className="p-6 sm:p-9">
          <div className={`text-center ${picked && !correct ? "animate-shake" : ""}`}>
            <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">
              Soru {idx + 1} · {typeLabel[q.type]}
            </p>

            {q.type === "glyph" && (
              <>
                <p className="mt-2 text-sm text-ivory-200/70">Sesi duyulan harfin suretini seç.</p>
                <button
                  onClick={() => speak(qKey, useArabic ? arNameOf(q.letter.id) : q.letter.name)}
                  className={`mt-4 inline-flex items-center gap-3 px-6 py-3 border border-gold-500/30 bg-gold-500/10 text-gold-200 hover:bg-gold-500/20 hover:border-gold-500/60 transition-all active:scale-95 ${listening ? "pulse-ring" : ""}`}
                >
                  {listening && voice.status === "playing" ? <WaveBars /> : <IconRepeat className="w-4 h-4" />}
                  Tekrar Dinle
                </button>
              </>
            )}

            {q.type === "listen" && (
              <p className="mt-4 arabic text-8xl sm:text-9xl leading-none glyph-illumined select-none" lang="ar">
                {q.letter.glyph}
              </p>
            )}

            {q.type === "sound" && (
              <>
                <p className="mt-2 text-sm text-ivory-200/70">Adı söylenen harfi bul.</p>
                <p className="mt-3 font-display text-5xl sm:text-6xl font-black text-ivory-100">
                  {q.letter.name}
                </p>
                <span className="mt-1 inline-block px-2.5 py-1 text-[10px] font-bold tracking-[0.22em] uppercase border border-iznik-500/40 bg-iznik-600/10 text-iznik-200">
                  {q.letter.tag}
                </span>
              </>
            )}

            {q.type === "hareke" && (
              <>
                <p className="mt-2 text-sm text-ivory-200/70">
                  Sesi duyulan harf hangi harekeyi taşıyor?
                </p>
                <button
                  onClick={() =>
                    speak(qKey, useArabic
                      ? `${q.letter.glyph}${harekeMark?.mark ?? ""}`
                      : harekeli(q.letter, harekeMark!).tr)
                  }
                  className={`mt-4 inline-flex items-center gap-3 px-6 py-3 border border-gold-500/30 bg-gold-500/10 text-gold-200 hover:bg-gold-500/20 hover:border-gold-500/60 transition-all active:scale-95 ${listening ? "pulse-ring" : ""}`}
                >
                  {listening && voice.status === "playing" ? <WaveBars /> : <IconRepeat className="w-4 h-4" />}
                  Tekrar Dinle
                </button>
              </>
            )}
          </div>

          {/* seçenekler */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(q.type === "hareke" ? harekeOptions : q.options).map((opt) => {
              const optId = q.type === "hareke" ? (opt as { mid: string }).mid : (opt as Letter).id;
              const isCorrect = q.type === "hareke" ? optId === q.mark : optId === q.letter.id;
              let cls = "border-gold-500/15 bg-ink-900/60 hover:border-gold-400/60 hover:bg-ink-800 hover:-translate-y-0.5";
              let badge: ReactNode = null;
              if (picked) {
                if (isCorrect) {
                  cls = "border-iznik-400/80 bg-iznik-600/15 shadow-[0_0_22px_rgba(47,163,155,0.25)]";
                  badge = <span className="absolute top-2 right-2 text-iznik-300 text-[10px] font-bold tracking-widest uppercase">Doğru</span>;
                } else if (optId === picked) {
                  cls = "border-mercan-400/80 bg-mercan-500/15";
                  badge = <span className="absolute top-2 right-2 text-mercan-300 text-[10px] font-bold tracking-widest uppercase">Yanlış</span>;
                } else {
                  cls = "border-ink-600/60 bg-ink-900/40 opacity-45";
                }
              }
              return (
                <button
                  key={optId}
                  onClick={() =>
                    q.type === "hareke" ? chooseMark(optId) : choose(opt as Letter)
                  }
                  disabled={!!picked}
                  className={`relative border px-4 py-6 text-center transition-all duration-300 active:scale-[0.97] ${cls}`}
                >
                  {badge}
                  {q.type === "hareke" ? (
                    <>
                      <span className="arabic block text-5xl leading-none text-ivory-100" lang="ar">
                        {(opt as { ar: string }).ar}
                      </span>
                      <span className="block mt-2 text-xs font-display font-bold tracking-widest uppercase text-ivory-200/75">
                        {(opt as { name: string }).name}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="arabic block text-5xl leading-none text-ivory-100" lang="ar">
                        {(opt as Letter).glyph}
                      </span>
                      <span className="block mt-2 text-xs font-display font-bold tracking-widest uppercase text-ivory-200/75">
                        {(opt as Letter).name}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {picked && (
            <p className={`mt-5 text-center text-sm font-semibold animate-fade-up ${correct ? "text-iznik-300" : "text-mercan-300"}`}>
              {correct
                ? "Aferin! Harf yerine oturdu."
                : `Doğrusu: ${q.letter.name} ${q.letter.glyph}`}
            </p>
          )}
        </div>
      </CornerFrame>

      {/* hareke sorusunda harf bilgisi */}
      {q.type === "hareke" && (
        <p className="mt-4 text-center text-[11px] text-ivory-200/45">
          İşaret, <span className="font-display font-bold text-gold-300">{q.letter.name}</span> harfinin üzerinde.
        </p>
      )}
    </div>
  );
}
