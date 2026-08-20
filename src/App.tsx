import { useCallback, useEffect, useRef, useState } from "react";
import { LETTERS, arNameOf, letterIndex, type Letter } from "./data/letters";
import {
  DEFAULT_VOICES,
  fetchElevenLabsVoices,
  speakBrowser,
  speakElevenLabs,
  stopSpeech,
  type SpeechSettings,
  type VoiceOption,
} from "./lib/speech";
import LetterDetail, { type VoiceState } from "./components/LetterDetail";
import LetterGrid from "./components/LetterGrid";
import HarekeLab from "./components/HarekeLab";
import Quiz from "./components/Quiz";
import SettingsModal from "./components/SettingsModal";
import {
  AmbientBackground,
  IconBook,
  IconCheck,
  IconGear,
  IconStar,
  IconX,
  ProgressRing,
  Separator,
  StarEight,
} from "./components/Ornaments";

/* ---------------- kalıcı depolama ---------------- */

const LS = {
  settings: "elifba:settings",
  mastered: "elifba:mastered",
  stats: "elifba:stats",
};

const load = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sessiz geç */
  }
};

/* ---------------- tipler ---------------- */

type View = "ders" | "hareke" | "quiz";
type ToastKind = "ok" | "warn" | "err";
interface Toast {
  id: number;
  msg: string;
  kind: ToastKind;
}

// Varsayılan ElevenLabs anahtarı; Ayarlar panelinden değiştirilebilir ya da boş bırakılabilir.
const defaultSettings: SpeechSettings = {
  apiKey: "sk_5343b52c452ea1ec10574b4d950bbbc41d2c3d2296cdb037",
  voiceId: DEFAULT_VOICES[0].id,
};

export default function App() {
  const [view, setView] = useState<View>("ders");
  const [selectedId, setSelectedId] = useState<string>(LETTERS[0].id);
  const [mastered, setMastered] = useState<string[]>(() => load<string[]>(LS.mastered, []));
  const [stats, setStats] = useState<{ best: number | null }>(() => load(LS.stats, { best: null }));
  const [settings, setSettings] = useState<SpeechSettings>(() => ({
    ...defaultSettings,
    ...load<Partial<SpeechSettings>>(LS.settings, {}),
  }));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastSeq = useRef(0);

  /* ---------- kalıcılık ---------- */
  useEffect(() => save(LS.mastered, mastered), [mastered]);
  useEffect(() => save(LS.stats, stats), [stats]);
  useEffect(() => save(LS.settings, settings), [settings]);

  /* ---------- hesap sesleri ---------- */
  const [accountVoices, setAccountVoices] = useState<VoiceOption[]>([]);
  useEffect(() => {
    const key = settings.apiKey.trim();
    if (!key) {
      setAccountVoices([]);
      return;
    }
    let alive = true;
    const t = window.setTimeout(() => {
      fetchElevenLabsVoices(key)
        .then((list) => {
          if (!alive) return;
          setAccountVoices(list);
          // hesaptaki Arapça etiketli sesi önceliklendir; yoksa Arapça
          // varsayılan kataloğu koru (geçersizse ilk varsayılana dön)
          const arabic = list.find((v) => v.arabic);
          setSettings((s) => {
            let id = s.voiceId;
            if (arabic) id = arabic.id;
            else if (
              !list.some((v) => v.id === id) &&
              !DEFAULT_VOICES.some((v) => v.id === id)
            ) {
              id = DEFAULT_VOICES[0].id;
            }
            return id === s.voiceId ? s : { ...s, voiceId: id };
          });
        })
        .catch(() => {
          if (alive) setAccountVoices([]);
        });
    }, 250);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [settings.apiKey]);

  const voiceCatalog = accountVoices.length ? accountVoices : DEFAULT_VOICES;
  const activeVoice =
    [...voiceCatalog, ...DEFAULT_VOICES].find((v) => v.id === settings.voiceId);
  const activeVoiceName = activeVoice ? activeVoice.name : "Özel Ses";

  /* ---------- toast ---------- */
  const pushToast = useCallback((msg: string, kind: ToastKind = "ok") => {
    const id = ++toastSeq.current;
    setToasts((t) => [...t.slice(-2), { id, msg, kind }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  /* ---------- ses denetleyicisi ---------- */
  const [voice, setVoice] = useState<VoiceState>({ key: null, status: "idle" });
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const genRef = useRef(0);

  const speak = useCallback(
    (key: string, text: string) => {
      const gen = ++genRef.current;
      const cur = voiceRef.current;
      if (cur.key === key && cur.status !== "idle") {
        stopSpeech();
        genRef.current++; // sürmekte olan akışı geçersiz kıl
        setVoice({ key: null, status: "idle" });
        return;
      }
      setVoice({ key, status: "loading" });
      void (async () => {
        let usedBrowser = false;
        if (settings.apiKey) {
          try {
            await speakElevenLabs(text, settings, () => genRef.current !== gen);
          } catch {
            usedBrowser = true;
            if (genRef.current !== gen) return;
            pushToast("ElevenLabs’e ulaşılamadı — tarayıcı sesi devrede.", "warn");
            setVoice({ key, status: "loading" });
          }
        } else {
          usedBrowser = true;
        }
        if (usedBrowser && genRef.current === gen) {
          try {
            await speakBrowser(text);
          } catch {
            /* yok say */
          }
        }
        if (genRef.current === gen) setVoice({ key: null, status: "idle" });
      })();
    },
    [settings, pushToast]
  );

  /* ---------- telaffuz metni ----------
   * ElevenLabs aktifken harf, harekeli Arapça adıyla (أَلِفْ…) ve harekeli
   * örnek kelimeyle okunur; tarayıcı sesinde Türkçe metin kullanılır. */
  const letterSpeechText = useCallback(
    (l: Letter) =>
      settings.apiKey.trim()
        ? `${arNameOf(l.id)}. ${l.wordArabic}.`
        : `${l.name}. ${l.wordLatin} — ${l.wordMeaning}.`,
    [settings.apiKey]
  );

  const hasEngine = settings.apiKey.trim().length > 0;

  /* ---------- harf gezinme ---------- */
  const idx = letterIndex(selectedId);
  const letter = LETTERS[idx];

  const goPrev = useCallback(() => {
    setSelectedId(LETTERS[(letterIndex(selectedId) - 1 + LETTERS.length) % LETTERS.length].id);
  }, [selectedId]);

  const goNext = useCallback(() => {
    setSelectedId(LETTERS[(letterIndex(selectedId) + 1) % LETTERS.length].id);
  }, [selectedId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (settingsOpen || view !== "ders") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") goPrev();
      else if (e.key === "ArrowLeft") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, settingsOpen, goNext, goPrev]);

  const switchView = (v: View) => {
    if (v === view) return;
    stopSpeech();
    setVoice({ key: null, status: "idle" });
    setView(v);
  };

  const pickLetter = (id: string) => {
    setSelectedId(id);
    const l = LETTERS[letterIndex(id)];
    speak(`letter:${id}`, letterSpeechText(l));
  };

  const masteredSet = new Set(mastered);

  const toggleMastered = () => {
    setMastered((m) => {
      if (m.includes(selectedId)) {
        pushToast(`${letter.name} listeden çıkarıldı`, "warn");
        return m.filter((x) => x !== selectedId);
      }
      pushToast(`${letter.name} öğrenildi olarak işaretlendi`, "ok");
      return [...m, selectedId];
    });
  };

  const addMastered = (ids: string[]) => {
    if (!ids.length) return;
    setMastered((m) => [...new Set([...m, ...ids])]);
  };

  const setBest = (score: number) => {
    setStats((s) => (s.best == null || score > s.best ? { best: score } : s));
  };

  const resetProgress = () => {
    setMastered([]);
    setStats({ best: null });
  };

  const tabs: { v: View; label: string; icon: React.ReactNode }[] = [
    { v: "ders", label: "Harfler", icon: <IconBook className="w-4 h-4" /> },
    { v: "hareke", label: "Harekeler", icon: <IconCheck className="w-4 h-4" /> },
    { v: "quiz", label: "Alıştırma", icon: <IconStar className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen font-body text-ivory-200">
      <AmbientBackground />

      {/* ---------- üst şerit: besmele ---------- */}
      <div className="border-b border-gold-500/10 bg-ink-950/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-center gap-4">
          <span className="hidden sm:block h-px flex-1 bg-gradient-to-r from-transparent to-gold-500/30" />
          <p className="arabic text-lg sm:text-xl text-gold-300/90" lang="ar" dir="rtl">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ
          </p>
          <span className="hidden sm:block h-px flex-1 bg-gradient-to-l from-transparent to-gold-500/30" />
        </div>
      </div>

      {/* ---------- başlık ---------- */}
      <header className="sticky top-0 z-40 border-b border-gold-500/10 bg-ink-900/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 py-3 flex-wrap">
            <button onClick={() => switchView("ders")} className="flex items-center gap-3 text-left group">
              <span className="text-gold-500 group-hover:rotate-45 transition-transform duration-500">
                <StarEight className="w-9 h-9" />
              </span>
              <span>
                <span className="block font-display font-black text-2xl leading-none tracking-[0.12em] gold-sheen">
                  ELİF-BÂ
                </span>
                <span className="block mt-1 text-[9px] font-bold tracking-[0.42em] text-iznik-400/90 uppercase">
                  Sesli Kur’an Elifbası
                </span>
              </span>
            </button>

            <nav className="flex items-center gap-1 order-3 w-full sm:order-none sm:w-auto justify-center">
              {tabs.map((t) => (
                <button
                  key={t.v}
                  onClick={() => switchView(t.v)}
                  className={`relative px-4 py-2 inline-flex items-center gap-2 text-xs font-bold tracking-[0.22em] uppercase transition-all ${
                    view === t.v ? "text-gold-300" : "text-ivory-200/50 hover:text-ivory-200"
                  }`}
                >
                  {t.icon}
                  {t.label}
                  {view === t.v && (
                    <span className="absolute -bottom-[13px] left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-gold-400" />
                  )}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setSettingsOpen(true)}
                title="Ses motoru"
                className={`hidden sm:inline-flex items-center gap-2 px-3 py-1.5 border text-[11px] font-bold tracking-[0.14em] uppercase transition-all hover:-translate-y-px ${
                  hasEngine
                    ? "border-gold-500/40 text-gold-300 bg-gold-500/5"
                    : "border-ink-600 text-ivory-200/55 hover:border-ink-500"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${hasEngine ? "bg-gold-400 shadow-[0_0_8px_rgba(240,212,136,0.9)]" : "bg-ink-500"}`}
                />
                {hasEngine ? `ElevenLabs · ${activeVoiceName}` : "Tarayıcı Sesi"}
                {hasEngine && <span className="arabic text-gold-200/80 text-[13px]">ع</span>}
              </button>

              <div className="text-gold-400" title={`${mastered.length} / ${LETTERS.length} harf öğrenildi`}>
                <ProgressRing
                  value={mastered.length / LETTERS.length}
                  size={42}
                  stroke={3}
                  label={<span className="text-[10px] font-bold text-ivory-200/80">{mastered.length}</span>}
                />
              </div>

              <button
                onClick={() => setSettingsOpen(true)}
                aria-label="Ayarlar"
                className="p-2.5 border border-gold-500/20 text-gold-300 hover:bg-gold-500/10 hover:border-gold-500/50 hover:rotate-45 active:scale-90 transition-all duration-300"
              >
                <IconGear />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ---------- içerik ---------- */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-16">
        {view === "ders" && (
          <>
            <div className="max-w-3xl mb-8 animate-fade-up">
              <p className="text-[10px] font-bold tracking-[0.32em] text-gold-400/80 uppercase">
                Kur’an-ı Kerim’i Okumaya İlk Adım
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-black text-ivory-100 mt-2 leading-tight">
                Adını ilk iki harfinden alan rehber:{" "}
                <span className="gold-sheen">Elif ile Bâ</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-ivory-200/65 leading-relaxed">
                Elifba, Arap alfabesindeki <span className="text-gold-300 font-semibold">28 harfi</span> ve
                temel okunuş kurallarını öğreten başlangıç kitabıdır. Her harfin Türkçe okunuşu,
                mahreci ve dört yazılış biçimi burada; sesiyle, suretiyle, sabırla.
              </p>
            </div>
            <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 items-start">
              <div className="lg:sticky lg:top-24 animate-fade-up">
                <LetterDetail
                  letter={letter}
                  index={idx}
                  total={LETTERS.length}
                  isMastered={masteredSet.has(letter.id)}
                  onPrev={goPrev}
                  onNext={goNext}
                  onToggleMastered={toggleMastered}
                  speak={speak}
                  voice={voice}
                  useArabic={hasEngine}
                />
                <p className="mt-3 text-center text-[11px] text-ivory-200/40 tracking-wide">
                  Elifba sağdan sola akar: ← sonraki harf, → önceki harf.
                </p>
              </div>
              <LetterGrid
                letters={LETTERS}
                selectedId={selectedId}
                mastered={masteredSet}
                voice={voice}
                onPick={pickLetter}
              />
            </div>
          </>
        )}

        {view === "hareke" && (
          <HarekeLab letters={LETTERS} speak={speak} voice={voice} useArabic={hasEngine} />
        )}

        {view === "quiz" && (
          <Quiz
            letters={LETTERS}
            best={stats.best}
            masteredCount={mastered.length}
            voice={voice}
            speak={speak}
            useArabic={hasEngine}
            onMasteredAdd={addMastered}
            onBest={setBest}
            onExit={() => switchView("ders")}
          />
        )}
      </main>

      {/* ---------- alt bilgi ---------- */}
      <footer className="border-t border-gold-500/10 bg-ink-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <Separator />
          <div className="mt-6 text-center">
            <p className="arabic text-2xl text-gold-300/80" lang="ar" dir="rtl">
              رَبِّ يَسِّرْ وَلَا تُعَسِّرْ
            </p>
            <p className="mt-2 text-xs italic text-ivory-200/50">
              “Rabbi yessir velâ tuassir” — Rabbim kolaylaştır, güçleştirme. Elifba meşkinin kadim duası.
            </p>
            <p className="mt-4 text-[11px] text-ivory-200/40">
              Seslendirme: <span className="text-gold-300/70">ElevenLabs · Arapça (Fusha) sesler</span> — harfler
              harekeli Arapça adlarıyla okunur; hesap sesleri açılışta otomatik yüklenir. Anahtarı ve sesi
              Ayarlar’dan değiştirebilirsin; anahtar boş bırakılırsa tarayıcı sesi devrededir.
            </p>
            <p className="mt-3 text-[11px] text-ivory-200/40">
              İlerlemek için:{" "}
              <a
                href="https://kuran.diyanet.gov.tr/elifba/"
                target="_blank"
                rel="noreferrer"
                className="text-iznik-300 underline decoration-iznik-500/40 hover:text-iznik-200"
              >
                Diyanet Elifba Sistemi
              </a>{" "}
              ·{" "}
              <a
                href="https://yenielifba.com/"
                target="_blank"
                rel="noreferrer"
                className="text-iznik-300 underline decoration-iznik-500/40 hover:text-iznik-200"
              >
                Yeni ElifBa
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* ---------- ayarlar ---------- */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        initialVoices={accountVoices}
        onSave={setSettings}
        onResetProgress={resetProgress}
        speak={speak}
        voice={voice}
        pushToast={pushToast}
      />

      {/* ---------- toastlar ---------- */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 px-4 w-full max-w-md pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`toast-in pointer-events-auto w-full flex items-center gap-3 border px-4 py-3 text-sm bg-ink-850/95 backdrop-blur-md shadow-[0_10px_40px_rgba(4,13,18,0.6)] ${
              t.kind === "ok"
                ? "border-iznik-500/50 text-iznik-200"
                : t.kind === "warn"
                  ? "border-gold-500/50 text-gold-200"
                  : "border-mercan-400/60 text-mercan-300"
            }`}
          >
            <span className="shrink-0">
              {t.kind === "ok" ? <IconCheck /> : t.kind === "warn" ? <IconStar filled className="w-4 h-4" /> : <IconX />}
            </span>
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
