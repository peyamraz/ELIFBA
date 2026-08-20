import { useState } from "react";
import type { Letter } from "../data/letters";
import { HAREKELER, harfAlirMi, harekeli, harekeById } from "../data/harekeler";
import {
  CornerFrame,
  IconSpeaker,
  IconX,
  Reveal,
  Separator,
  StarEight,
  WaveBars,
} from "./Ornaments";
import type { VoiceState } from "./LetterDetail";

interface Props {
  letters: Letter[];
  speak: (key: string, text: string) => void;
  voice: VoiceState;
  useArabic: boolean;
}

const FORM_IDS = ["ustun", "esre", "otre", "cezm"] as const;

export default function HarekeLab({ letters, speak, voice, useArabic }: Props) {
  const [harekeId, setHarekeId] = useState("ustun");
  const [letterId, setLetterId] = useState("be");
  const hareke = harekeById(harekeId);
  const letter = letters.find((l) => l.id === letterId) ?? letters[0];
  const ok = harfAlirMi(letter, hareke);
  const combo = ok ? harekeli(letter, hareke) : null;

  const sayText = (ar: string, tr: string) => (useArabic ? ar : tr);
  const bigKey = `lab:${letterId}:${harekeId}`;
  const bigActive = voice.key === bigKey;

  return (
    <section aria-label="Hareke deney tahtası" className="animate-fade-up">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto">
          <StarEight className="w-9 h-9 text-gold-500 mx-auto" />
          <p className="mt-3 text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase">
            Okuma İşaretleri
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ivory-100 mt-2">
            Harekeler: <span className="gold-sheen">Sesin Mührü</span>
          </h2>
          <p className="mt-3 text-sm text-ivory-200/65 leading-relaxed">
            Harfleri tek başına seslendirmek yetmez; kelime oluşturmak için{" "}
            <em className="text-gold-300/90 not-italic font-semibold">hareke</em> adı verilen
            işaretler kullanılır. Bir işaret, bir harf seç — tahta sana nasıl okunacağını söylesin.
          </p>
        </div>
      </Reveal>

      {/* işaret seçici */}
      <Reveal delay={80}>
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-5 gap-2">
          {HAREKELER.map((h) => {
            const active = h.id === harekeId;
            return (
              <button
                key={h.id}
                onClick={() => setHarekeId(h.id)}
                className={`group flex flex-col items-center gap-1 border px-3 py-3.5 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.97] ${
                  active
                    ? "border-gold-400/80 bg-gold-500/10 shadow-[0_0_22px_rgba(212,175,90,0.18)]"
                    : "border-gold-500/12 bg-ink-850/70 hover:border-gold-500/45"
                }`}
              >
                <span
                  className={`arabic text-3xl leading-none ${active ? "text-gold-200" : "text-ivory-100 group-hover:text-gold-200"}`}
                  lang="ar"
                >
                  {h.demo}
                </span>
                <span className={`font-display font-bold text-xs tracking-widest uppercase ${active ? "text-gold-300" : "text-ivory-200/80"}`}>
                  {h.name}
                </span>
                <span className="text-[10px] tracking-wider text-iznik-400/75">{h.arName}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* işaret açıklaması */}
      <Reveal delay={120}>
        <div className="mt-5 max-w-2xl mx-auto border border-ink-600/70 bg-ink-850/50 px-5 py-4">
          <p className="text-sm leading-relaxed text-ivory-200/75">
            <span className="font-display font-bold text-gold-300 tracking-wide">{hareke.name}</span>{" "}
            <span className="text-iznik-400/80 text-xs uppercase tracking-widest">({hareke.arName})</span>
            {" — "}
            {hareke.desc}
          </p>
        </div>
      </Reveal>

      {/* harf seçici şerit */}
      <Reveal delay={160}>
        <div className="mt-8">
          <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase mb-3">Harf Seç</p>
          <div className="grid grid-cols-7 sm:grid-cols-14 lg:grid-cols-14 gap-1.5">
            {letters.map((l) => {
              const active = l.id === letterId;
              return (
                <button
                  key={l.id}
                  onClick={() => setLetterId(l.id)}
                  title={l.name}
                  aria-label={l.name}
                  className={`arabic aspect-square text-xl sm:text-2xl leading-none border transition-all duration-200 active:scale-90 ${
                    active
                      ? "border-gold-400/80 bg-ink-700/80 text-gold-200 shadow-[0_0_16px_rgba(212,175,90,0.25)]"
                      : "border-gold-500/10 bg-ink-850/60 text-ivory-100/85 hover:border-gold-500/45 hover:text-gold-200"
                  }`}
                  lang="ar"
                >
                  {l.glyph}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      <div className="mt-8 grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 items-stretch">
        {/* büyük gösterim kartı */}
        <Reveal delay={200}>
          <CornerFrame
            key={`${letterId}:${harekeId}`}
            className={`border border-gold-500/20 bg-ink-850/80 h-full flex flex-col items-center justify-center px-6 py-10 animate-pop-in ${bigActive ? "pulse-ring" : ""}`}
          >
            {combo ? (
              <>
                <span
                  className="arabic text-[6.5rem] sm:text-[8rem] leading-none glyph-illumined font-bold select-none"
                  lang="ar"
                >
                  {combo.ar}
                </span>
                <div className="mt-5 text-center">
                  <p className="text-sm text-ivory-200/60">
                    <span className="font-display font-bold text-ivory-100 tracking-wider">{letter.name}</span>
                    {" + "}
                    <span className="font-display font-bold text-gold-300 tracking-wider">{hareke.name}</span>
                    {" → "}
                    <span className="font-display font-bold text-2xl text-iznik-300 tracking-widest uppercase">
                      {combo.tr}
                    </span>
                  </p>
                  <button
                    onClick={() => speak(bigKey, sayText(combo.ar, combo.tr))}
                    className={`mt-5 inline-flex items-center gap-3 px-6 py-3 font-display font-bold tracking-[0.18em] uppercase text-sm transition-all active:scale-95 ${
                      bigActive
                        ? "bg-gold-300 text-ink-950 shadow-[0_0_26px_rgba(240,212,136,0.4)]"
                        : "bg-gold-500 hover:bg-gold-300 text-ink-950 shadow-[0_0_18px_rgba(212,175,90,0.25)]"
                    }`}
                  >
                    {bigActive && voice.status === "playing" ? (
                      <>
                        <WaveBars /> Okunuyor
                      </>
                    ) : bigActive ? (
                      <>
                        <IconSpeaker className="w-4 h-4 spin-slow" /> Yükleniyor
                      </>
                    ) : (
                      <>
                        <IconSpeaker /> Dinle
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center">
                <span className="inline-flex text-mercan-300">
                  <IconX className="w-10 h-10" />
                </span>
                <p className="mt-3 font-display font-bold text-lg text-ivory-100">
                  Elif {hareke.name.toLowerCase()} almaz
                </p>
                <p className="mt-1 text-xs text-ivory-200/55 max-w-xs leading-relaxed">
                  Elif zaten bir ses taşıyıcısıdır; sessizleştirilemez ve iki kez okunmaz.
                  Başka bir harf seç.
                </p>
              </div>
            )}
          </CornerFrame>
        </Reveal>

        {/* dört hareke panosu */}
        <Reveal delay={260}>
          <div className="h-full">
            <p className="text-[10px] font-bold tracking-[0.32em] text-iznik-400 uppercase mb-3">
              {letter.name} harfinin dört hâli
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2.5">
              {FORM_IDS.map((fid) => {
                const h = harekeById(fid);
                const c = harekeli(letter, h);
                const k = `lab4:${letterId}:${fid}`;
                const active = voice.key === k;
                const picked = harekeId === fid;
                return (
                  <button
                    key={fid}
                    onClick={() => {
                      setHarekeId(fid);
                      speak(k, sayText(c.ar, c.tr));
                    }}
                    className={`group border px-3 py-5 flex flex-col items-center gap-1.5 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.96] ${
                      picked
                        ? "border-iznik-400/70 bg-iznik-600/10"
                        : "border-gold-500/12 bg-ink-850/60 hover:border-gold-500/50"
                    }`}
                  >
                    <span
                      className={`arabic text-4xl leading-none ${active ? "text-iznik-200" : "text-ivory-100 group-hover:text-gold-200"}`}
                      lang="ar"
                    >
                      {c.ar}
                    </span>
                    <span className="font-display font-bold text-xs tracking-widest uppercase text-ivory-200/80">
                      {c.tr}
                    </span>
                    <span className="text-[10px] text-iznik-400/70">{h.name}</span>
                    {active && voice.status === "playing" ? (
                      <WaveBars className="h-3 text-iznik-300" />
                    ) : active ? (
                      <span className="text-iznik-300 text-[10px]">yükleniyor…</span>
                    ) : (
                      <span className="text-ivory-200/35 group-hover:text-gold-300 transition-colors">
                        <IconSpeaker className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <Separator className="my-5" />

            <div className="border border-ink-600/70 bg-ink-850/50 px-5 py-4">
              <p className="text-xs leading-relaxed text-ivory-200/60">
                <span className="font-display font-bold text-gold-300">İpucu:</span> Kalın harfler
                (hı, sad, dad, tı, zı, ğayn, kaf) harekeleri de kalınlaştırır: üstün onlarda{" "}
                <span className="text-iznik-300 font-semibold">“a”</span>, esre{" "}
                <span className="text-iznik-300 font-semibold">“ı”</span>, ötre{" "}
                <span className="text-iznik-300 font-semibold">“u”</span> okutur. Şedde ise harfi
                çiftler: <span className="arabic text-base text-ivory-100" lang="ar">بَّ</span>{" "}
                “bbe” diye okunur.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
