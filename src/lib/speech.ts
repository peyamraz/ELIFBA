export type Engine = "elevenlabs" | "browser";

export interface SpeechSettings {
  apiKey: string;
  voiceId: string;
}

export interface VoiceOption {
  id: string;
  name: string;
}

export const DEFAULT_VOICES: VoiceOption[] = [
  { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel" },
  { id: "pNInz6obpgDQGcFmaJgB", name: "Adam" },
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Bella" },
  { id: "ErXwobaYiN019PkySvjV", name: "Antoni" },
  { id: "MF3mGyEYCl7XYWbV9V6O", name: "Elli" },
  { id: "TxGEqnHWrfWFTfGW9XjX", name: "Josh" },
  { id: "VR6AewLTigWG4xSOukaG", name: "Arnold" },
  { id: "yoZ06aMxZJJ28mfd3POQ", name: "Sam" },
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

export async function fetchElevenLabsVoices(
  apiKey: string
): Promise<VoiceOption[]> {
  const res = await fetch("https://api.elevenlabs.io/v1/voices", {
    headers: { "xi-api-key": apiKey, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Ses listesi alınamadı (${res.status})`);
  const data: {
    voices?: { voice_id: string; name: string }[];
  } = await res.json();
  return (data.voices ?? []).map((v) => ({ id: v.voice_id, name: v.name }));
}
