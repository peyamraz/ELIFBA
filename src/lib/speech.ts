export type Engine = "elevenlabs" | "browser";

export interface SpeechSettings {
  apiKey: string;
  voiceId: string;
}

export interface VoiceOption {
  id: string;
  name: string;
  /** hesap seslerinde etiketten tespit edilen Arapça işareti */
  arabic?: boolean;
}

/**
 * Varsayılan ses kataloğu: Arapça (Fusha) ElevenLabs sesleri.
 * Harf adları Arap harfleriyle okunduğu için elifba dersine en uygun tonlar seçildi.
 */
export const DEFAULT_VOICES: VoiceOption[] = [
  { id: "gMB389pj77Qe5nErWNjd", name: "Sara · Arapça Koç" },
  { id: "qi4PkV9c01kb869Vh7Su", name: "Asmaa · Fusha" },
  { id: "xvhpbk8otnNHtT3fjCpr", name: "Omar · Fusha" },
  { id: "EUojVLG1QfxaqqH4ce6s", name: "Razan · Akademik" },
  { id: "fkqevZRU7Xj52dY1CTkq", name: "Hicazî · Fusha" },
  { id: "w4LX7bK479eHGM1k15Em", name: "Habîbe · Hikâye" },
  { id: "t8atLZaWuCcW6gENDwwa", name: "Eşref · Fusha" },
  { id: "ML7jGRDg4E9hIl5qEm1Z", name: "Süheyr · Fusha" },
];

export const ELEVENLABS_MODEL = "eleven_multilingual_v2";

let audio: HTMLAudioElement | null = null;

export function stopSpeech(): void {
  if (audio) {
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.removeAttribute("src");
    audio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function playBlob(blob: Blob): Promise<void> {
  stopSpeech();
  const el = new Audio();
  const url = URL.createObjectURL(blob);
  el.src = url;
  audio = el;
  return new Promise<void>((resolve) => {
    let settled = false;
    const cleanup = () => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(url);
      resolve();
    };
    el.onended = cleanup;
    el.onerror = cleanup;
    el.onpause = cleanup; // dışarıdan durdurulursa söz çözülür
    el.play().catch(cleanup);
  });
}

export async function speakElevenLabs(
  text: string,
  settings: SpeechSettings,
  isCancelled?: () => boolean
): Promise<void> {
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(settings.voiceId)}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": settings.apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: ELEVENLABS_MODEL,
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.75,
          style: 0.1,
          use_speaker_boost: true,
        },
      }),
    }
  );
  if (res.status === 401 || res.status === 403) {
    throw new Error("Anahtar geçersiz veya kota doldu");
  }
  if (!res.ok) {
    throw new Error(`ElevenLabs yanıt vermedi (${res.status})`);
  }
  if (isCancelled?.()) return;
  const blob = await res.blob();
  if (!blob.type.startsWith("audio")) {
    throw new Error("Beklenmeyen yanıt biçimi");
  }
  if (isCancelled?.()) return;
  await playBlob(blob);
}

export function speakBrowser(text: string): Promise<void> {
  return new Promise<void>((resolve) => {
    const synth = window.speechSynthesis;
    if (!synth) {
      resolve();
      return;
    }
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "tr-TR";
    utter.rate = 0.92;
    utter.pitch = 1;
    const voices = synth.getVoices();
    const tr = voices.find((v) => v.lang?.toLowerCase().startsWith("tr"));
    if (tr) utter.voice = tr;
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    utter.onend = done;
    utter.onerror = done;
    synth.speak(utter);
    // bazı tarayıcılar onend tetiklemez; güvenlik sınırı
    window.setTimeout(done, Math.min(30000, 1500 + text.length * 120));
  });
}

const ARABIC_MARK = /arab|فصحى|عرب/i;

function looksArabic(labels?: Record<string, string | undefined> | null): boolean {
  if (!labels) return false;
  return Object.values(labels).some((v) => typeof v === "string" && ARABIC_MARK.test(v));
}

export async function fetchElevenLabsVoices(
  apiKey: string
): Promise<VoiceOption[]> {
  const res = await fetch("https://api.elevenlabs.io/v1/voices", {
    headers: { "xi-api-key": apiKey, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Ses listesi alınamadı (${res.status})`);
  const data: {
    voices?: {
      voice_id: string;
      name: string;
      labels?: Record<string, string | undefined> | null;
    }[];
  } = await res.json();
  return (data.voices ?? []).map((v) => ({
    id: v.voice_id,
    name: v.name,
    arabic: looksArabic(v.labels),
  }));
}
