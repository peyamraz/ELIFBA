import { useEffect, useState } from "react";
import {
  DEFAULT_VOICES,
  fetchElevenLabsVoices,
  type SpeechSettings,
  type VoiceOption,
} from "../lib/speech";
import {
  CornerFrame,
  IconGear,
  IconKey,
  IconSpeaker,
  IconX,
  Separator,
  WaveBars,
} from "./Ornaments";
import type { VoiceState } from "./LetterDetail";

interface Props {
  open: boolean;
  onClose: () => void;
  settings: SpeechSettings;
  initialVoices: VoiceOption[];
  onSave: (s: SpeechSettings) => void;
  onResetProgress: () => void;
  speak: (key: string, text: string) => void;
  voice: VoiceState;
  pushToast: (msg: string, kind?: "ok" | "warn" | "err") => void;
}

const TEST_KEY = "settings-test";

export default function SettingsModal({
  open,
  onClose,
  settings,
  initialVoices,
  onSave,
  onResetProgress,
  speak,
  voice,
  pushToast,
}: Props) {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [voiceId, setVoiceId] = useState(settings.voiceId);
  const [voices, setVoices] = useState<VoiceOption[]>(DEFAULT_VOICES);
  const [voicesMsg, setVoicesMsg] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setApiKey(settings.apiKey);
      setVoiceId(settings.voiceId);
      const base = initialVoices.length
        ? [
            ...initialVoices,
            ...DEFAULT_VOICES.filter(
              (d) => !initialVoices.some((a) => a.id === d.id)
            ),
          ]
        : DEFAULT_VOICES;
      // kayıtlı ses listede yoksa seçilebilir kalsın
      const withSaved = base.some((v) => v.id === settings.voiceId)
        ? base
        : [{ id: settings.voiceId, name: "Kayıtlı Ses" }, ...base];
      setVoices(withSaved);
      setVoicesMsg(
        initialVoices.length ? `Hesabından ${initialVoices.length} ses yüklendi.` : null
      );
      setConfirmReset(false);
    }
  }, [open, settings, initialVoices]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // anahtar değiştiyse ya da uygulama düzeyinde yüklenemediyse hesap seslerini çek
  const keyEdited = apiKey.trim() !== settings.apiKey;
  const needFetch = keyEdited || initialVoices.length === 0;
  useEffect(() => {
    if (!open || !apiKey.trim() || !needFetch) return;
    let alive = true;
    const timer = window.setTimeout(() => {
      setVoicesMsg("Sesler yükleniyor…");
      fetchElevenLabsVoices(apiKey.trim())
        .then((list) => {
          if (!alive) return;
          if (list.length) {
            const merged = [
              ...list,
              ...DEFAULT_VOICES.filter((d) => !list.some((a) => a.id === d.id)),
            ];
            const withSaved = merged.some((v) => v.id === voiceId)
              ? merged
              : [{ id: voiceId, name: "Kayıtlı Ses" }, ...merged];
            setVoices(withSaved);
            setVoicesMsg(`Hesabından ${list.length} ses bulundu.`);
          } else {
            setVoicesMsg("Hesapta ses bulunamadı; varsayılanlar listeleniyor.");
          }
        })
        .catch(() => {
          if (!alive) return;
          setVoices(DEFAULT_VOICES);
          setVoicesMsg("Ses listesi alınamadı — varsayılan sesler gösteriliyor.");
        });
    }, 650);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [open, apiKey, needFetch, voiceId]);

  if (!open) return null;

  const testing = voice.key === TEST_KEY;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/85 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ses ayarları"
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CornerFrame className="border border-gold-500/25 bg-ink-850 animate-pop-in">
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3 text-gold-400">
                <IconGear className="w-6 h-6" />
                <div>
                  <h2 className="font-display text-2xl font-bold text-ivory-100">Ses Ayarları</h2>
                  <p className="text-xs text-ivory-200/55 mt-0.5">ElevenLabs ile elifba seslendirme</p>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Kapat"
                className="p-2 text-ivory-200/60 hover:text-gold-300 hover:bg-gold-500/10 transition-colors"
              >
                <IconX />
              </button>
            </div>

            {/* durum */}
            <div
              className={`mt-5 flex items-center gap-2.5 border px-4 py-3 text-xs font-semibold tracking-wide ${
                apiKey.trim()
                  ? "border-gold-500/30 bg-gold-500/5 text-gold-200"
                  : "border-ink-600 bg-ink-900/60 text-ivory-200/60"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${apiKey.trim() ? "bg-gold-400 shadow-[0_0_10px_rgba(240,212,136,0.8)]" : "bg-ink-500"}`} />
              {apiKey.trim()
                ? "ElevenLabs etkin — harfler yapay zekâ sesiyle okunur."
                : "Yedek mod: tarayıcının kendi sesi (Web Speech) kullanılıyor."}
            </div>

            {/* api anahtarı */}
            <label className="block mt-5">
              <span className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-iznik-400 uppercase">
                <IconKey className="w-3.5 h-3.5" /> ElevenLabs API Anahtarı
              </span>
              <div className="mt-2 flex gap-2">
                <input
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk_…"
                  autoComplete="off"
                  spellCheck={false}
                  className="flex-1 min-w-0 px-3.5 py-2.5 bg-ink-900 border border-gold-500/20 text-sm text-ivory-100 placeholder:text-ivory-200/30 focus:outline-none focus:border-gold-400/70 focus:shadow-[0_0_18px_rgba(212,175,90,0.15)] transition-all"
                />
                <button
                  onClick={() => setShowKey((s) => !s)}
                  className="px-3 text-xs font-semibold text-gold-300/80 border border-gold-500/20 hover:border-gold-500/50 hover:text-gold-300 transition-colors"
                >
                  {showKey ? "Gizle" : "Göster"}
                </button>
              </div>
              <span className="mt-2 block text-[11px] leading-relaxed text-ivory-200/45">
                Varsayılan katalog Arapça (Fusha) seslerden oluşur; harfler harekeli
                Arapça adlarıyla okunur. Anahtar yalnızca bu tarayıcıda saklanır ve
                istekler doğrudan{" "}
                <a
                  href="https://elevenlabs.io/app/home"
                  target="_blank"
                  rel="noreferrer"
                  className="text-iznik-300 underline decoration-iznik-500/40 hover:text-iznik-200"
                >
                  elevenlabs.io
                </a>
                ’a gider. Anahtarı olmayanlar için tarayıcı sesi devrededir.
              </span>
            </label>

            {/* ses seçimi */}
            <label className="block mt-5">
              <span className="text-[10px] font-bold tracking-[0.3em] text-iznik-400 uppercase">Ses</span>
              <select
                value={voiceId}
                onChange={(e) => setVoiceId(e.target.value)}
                className="mt-2 w-full px-3.5 py-2.5 bg-ink-900 border border-gold-500/20 text-sm text-ivory-100 focus:outline-none focus:border-gold-400/70 transition-all"
              >
                {voices.map((v) => (
                  <option key={v.id} value={v.id} className="bg-ink-900">
                    {v.name}
                  </option>
                ))}
              </select>
              {voicesMsg && <span className="mt-1.5 block text-[11px] text-ivory-200/45">{voicesMsg}</span>}
            </label>

            {/* sınama */}
            <button
              onClick={() =>
        speak(
          TEST_KEY,
          settings.apiKey.trim()
            ? "أَلِفْ، بَاء، تَاء، ثَاء. أَهْلًا بِكَ فِي الْإِلِفْبَاء."
            : "Elif, be, pe, te. Elifbaya hoş geldin."
        )
      }
              className={`mt-5 w-full inline-flex items-center justify-center gap-3 px-5 py-3 border text-sm font-display font-bold tracking-[0.2em] uppercase transition-all active:scale-[0.98] ${
                testing
                  ? "border-iznik-400/70 bg-iznik-600/10 text-iznik-200"
                  : "border-gold-500/30 bg-gold-500/10 text-gold-200 hover:bg-gold-500/20 hover:border-gold-500/60"
              }`}
            >
              {testing ? <WaveBars /> : <IconSpeaker />}
              {testing ? "Okunuyor…" : "Sesi Sına"}
            </button>

            <Separator className="my-6" />

            <div className="flex items-center justify-between gap-3 flex-wrap">
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-mercan-300 font-semibold">Emin misin?</span>
                  <button
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                      pushToast("İlerleme sıfırlandı", "warn");
                    }}
                    className="px-3 py-1.5 text-xs font-bold bg-mercan-500/80 hover:bg-mercan-500 text-ivory-100 transition-colors"
                  >
                    Evet, sıfırla
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-ivory-200/60 border border-ink-600 hover:border-ink-500 transition-colors"
                  >
                    Vazgeç
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="text-xs font-semibold text-ivory-200/50 hover:text-mercan-300 underline decoration-ink-600 underline-offset-4 transition-colors"
                >
                  İlerlemeyi sıfırla
                </button>
              )}
              <button
                onClick={() => {
                  onSave({ apiKey: apiKey.trim(), voiceId });
                  pushToast("Ayarlar kaydedildi", "ok");
                  onClose();
                }}
                className="px-6 py-2.5 bg-gold-500 hover:bg-gold-300 text-ink-950 font-display font-bold tracking-[0.2em] uppercase text-sm shadow-[0_0_22px_rgba(212,175,90,0.25)] active:scale-95 transition-all"
              >
                Kaydet
              </button>
            </div>
          </div>
        </CornerFrame>
      </div>
    </div>
  );
}
