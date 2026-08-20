import { useEffect, useRef, type ReactNode } from "react";

/* ---------------- ikonlar (çizgi SVG) ---------------- */

interface IconProps {
  className?: string;
}

export const IconSpeaker = ({ className = "w-5 h-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.5 6a9 9 0 0 1 0 12" />
  </svg>
);

export const IconGear = ({ className = "w-5 h-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M19.4 15a1.6 1.6 0 0 0 .32 1.77l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.6 1.6 0 0 0-1.77-.32 1.6 1.6 0 0 0-.97 1.47V21a2 2 0 1 1-4 0v-.09a1.6 1.6 0 0 0-1.05-1.47 1.6 1.6 0 0 0-1.77.32l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.6 1.6 0 0 0 .32-1.77 1.6 1.6 0 0 0-1.47-.97H3a2 2 0 1 1 0-4h.09a1.6 1.6 0 0 0 1.47-1.05 1.6 1.6 0 0 0-.32-1.77l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.6 1.6 0 0 0 1.77.32h.08A1.6 1.6 0 0 0 9.83 3V3a2 2 0 1 1 4 0v.09a1.6 1.6 0 0 0 .97 1.47h.08a1.6 1.6 0 0 0 1.77-.32l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.6 1.6 0 0 0-.32 1.77v.08a1.6 1.6 0 0 0 1.47.97H21a2 2 0 1 1 0 4h-.09a1.6 1.6 0 0 0-1.47.97Z" />
  </svg>
);

export const IconStar = ({ className = "w-4 h-4", filled = false }: IconProps & { filled?: boolean }) => (
  <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className={className}>
    <path d="M12 3.4 14.5 9l6 .6-4.5 4 1.3 5.9L12 16.4l-5.3 3.1L8 13.6l-4.5-4 6-.6L12 3.4Z" />
  </svg>
);

export const IconArrowLeft = ({ className = "w-5 h-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const IconArrowRight = ({ className = "w-5 h-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);

export const IconCheck = ({ className = "w-4 h-4" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 12.5 9.5 18 20 6.5" />
  </svg>
);

export const IconX = ({ className = "w-4 h-4" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const IconRepeat = ({ className = "w-4 h-4" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M17 2v4H6a3 3 0 0 0-3 3v2" />
    <path d="m17 4 3-2-3-2" transform="translate(0 2)" />
    <path d="M7 22v-4h11a3 3 0 0 0 3-3v-2" />
    <path d="m7 20-3 2 3 2" transform="translate(0 -2)" />
  </svg>
);

export const IconKey = ({ className = "w-4 h-4" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="8" cy="15" r="4.2" />
    <path d="M11 12 20 3M16 7l3 3M13.5 9.5l2 2" />
  </svg>
);

export const IconBook = ({ className = "w-5 h-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 6.5C10.5 4.8 8 4 4.5 4v14c3.5 0 6 .8 7.5 2.5 1.5-1.7 4-2.5 7.5-2.5V4C16 4 13.5 4.8 12 6.5Z" />
    <path d="M12 6.5v14" />
  </svg>
);

/* Sekiz köşeli yıldız (hatem) */
export const StarEight = ({ className = "w-8 h-8" }: IconProps) => (
  <svg viewBox="0 0 48 48" fill="none" className={className}>
    <rect x="13" y="13" width="22" height="22" stroke="currentColor" strokeWidth="2" />
    <rect x="13" y="13" width="22" height="22" stroke="currentColor" strokeWidth="2" transform="rotate(45 24 24)" />
    <circle cx="24" cy="24" r="3" fill="currentColor" />
  </svg>
);

/* ---------------- ayraç ---------------- */

export const Separator = ({ className = "" }: IconProps) => (
  <div className={`flex items-center gap-3 text-gold-500/70 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold-500/40 to-gold-500/70" />
    <StarEight className="w-4 h-4" />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold-500/40 to-gold-500/70" />
  </div>
);

/* ---------------- köşe tezhibi ---------------- */

const Corner = ({ pos }: { pos: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={`absolute w-5 h-5 text-gold-500 ${pos}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
  >
    <path d="M2 12V4a2 2 0 0 1 2-2h8" strokeLinecap="round" />
    <path d="M6.5 6.5 9 4l2.5 2.5L9 9 6.5 6.5Z" fill="currentColor" stroke="none" />
  </svg>
);

export const CornerFrame = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`relative ${className}`}>
    <Corner pos="top-1.5 left-1.5" />
    <Corner pos="top-1.5 right-1.5 rotate-90" />
    <Corner pos="bottom-1.5 right-1.5 rotate-180" />
    <Corner pos="bottom-1.5 left-1.5 -rotate-90" />
    {children}
  </div>
);

/* ---------------- ilerleme halkası ---------------- */

export function ProgressRing({
  value,
  size = 44,
  stroke = 3.5,
  label,
}: {
  value: number; // 0..1
  size?: number;
  stroke?: number;
  label?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ringGold)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.2,0.8,0.3,1)" }}
        />
        <defs>
          <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#58c4bb" />
            <stop offset="100%" stopColor="#f0d488" />
          </linearGradient>
        </defs>
      </svg>
      {label != null && <div className="absolute inset-0 flex items-center justify-center">{label}</div>}
    </div>
  );
}

/* ---------------- kaydırma ile beliren ---------------- */

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("in");
            io.disconnect();
          }
        });
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ---------------- ortam arka planı ---------------- */

export const AmbientBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden bg-ink-900" aria-hidden="true">
    <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_50%_-10%,#0d2833_0%,transparent_70%)]" />
    <div className="absolute inset-0 girih-bg opacity-[0.07]" />
    <div className="glow-orb w-[480px] h-[480px] bg-iznik-600/40 -top-32 -left-24" />
    <div className="glow-orb w-[420px] h-[420px] bg-gold-700/30 top-1/3 -right-32" style={{ animationDelay: "3s" }} />
    <div className="glow-orb w-[380px] h-[380px] bg-mercan-500/20 -bottom-40 left-1/3" style={{ animationDelay: "5.5s" }} />
    <div className="absolute inset-0 vignette" />
  </div>
);

/* ---------------- dalga çubukları ---------------- */

export const WaveBars = ({ className = "" }: IconProps) => (
  <span className={`inline-flex items-end gap-[3px] h-4 ${className}`} aria-hidden="true">
    <span className="wavebar h-full" />
    <span className="wavebar h-full" />
    <span className="wavebar h-full" />
    <span className="wavebar h-full" />
    <span className="wavebar h-full" />
  </span>
);
