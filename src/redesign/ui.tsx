import type { ReactNode } from "react";
import type { Lang } from "@/i18n/translations";

/** Flags drawn as SVG (emoji flags don't render on Windows). */
export function Flag({ code }: { code: Lang }) {
  const common = { width: 30, height: 20, viewBox: "0 0 30 20", "aria-hidden": true, className: "block border border-ink" } as const;
  switch (code) {
    case "cs":
      return (
        <svg {...common}><rect width="30" height="10" fill="#FFFFFF" /><rect y="10" width="30" height="10" fill="#D7141A" /><path d="M0 0l15 10L0 20z" fill="#11457E" /></svg>
      );
    case "en":
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#012169" />
          <path d="M0 0l30 20M30 0L0 20" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M0 0l30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.5" />
          <path d="M15 0v20M0 10h30" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M15 0v20M0 10h30" stroke="#C8102E" strokeWidth="3.5" />
        </svg>
      );
    case "pl":
      return <svg {...common}><rect width="30" height="10" fill="#FFFFFF" /><rect y="10" width="30" height="10" fill="#DC143C" /></svg>;
    case "ko":
      return (
        <svg {...common}>
          <rect width="30" height="20" fill="#FFFFFF" />
          <circle cx="15" cy="10" r="5" fill="#0047A0" />
          <path d="M10 10a5 5 0 0 1 10 0a2.5 2.5 0 0 1-5 0a2.5 2.5 0 0 0-5 0z" fill="#CD2E3A" />
          <path d="M3.5 5.5L6 2.5M5 6.5l2.5-3M6.5 7.5L9 4.5M21 4.5l2.5 3M22.5 3.5l2.5 3M24 2.5l2.5 3M3.5 14.5L6 17.5M5 13.5l2.5 3M6.5 12.5L9 15.5M21 15.5l2.5-3M22.5 16.5l2.5-3M24 17.5l2.5-3" stroke="#000000" strokeWidth="1.2" />
        </svg>
      );
    case "uk":
      return <svg {...common}><rect width="30" height="10" fill="#0057B7" /><rect y="10" width="30" height="10" fill="#FFD700" /></svg>;
    case "sk":
      return (
        <svg {...common}>
          <rect width="30" height="7" fill="#FFFFFF" /><rect y="7" width="30" height="6" fill="#0B4EA2" /><rect y="13" width="30" height="7" fill="#EE1C25" />
          <path d="M7 4h8v7c0 3-4 5-4 5s-4-2-4-5z" fill="#EE1C25" stroke="#FFFFFF" strokeWidth="1" />
          <path d="M11 6v7M9 8h4M8.5 10.3h5" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );
    case "de":
      return <svg {...common}><rect width="30" height="7" fill="#000000" /><rect y="7" width="30" height="6" fill="#DD0000" /><rect y="13" width="30" height="7" fill="#FFCE00" /></svg>;
  }
}

export const SITE_LANGS: { code: Lang; name: string }[] = [
  { code: "cs", name: "Čeština" },
  { code: "en", name: "English" },
  { code: "pl", name: "Polski" },
  { code: "ko", name: "한국어" },
  { code: "uk", name: "Українська" },
  { code: "sk", name: "Slovenčina" },
];

/** Gold numbered badge + big Nunito heading used for steps 1–3. */
export function StepHeading({ n, id, children }: { n: number; id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="m-0 flex items-center gap-3.5 md:gap-5 font-display font-black text-[34px] md:text-[52px] leading-[1.05] tracking-[-0.02em]">
      <span className="flex-none w-[52px] h-[52px] md:w-[76px] md:h-[76px] flex items-center justify-center bg-num text-ink border-[3px] border-ink rounded-[4px] shadow-[4px_4px_0_#1D1B16] md:shadow-[5px_5px_0_#1D1B16] text-[30px] md:text-[44px] tracking-normal">
        {n}.
      </span>
      <span className="min-w-0">{children}</span>
    </h2>
  );
}

export function CheckMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#1D1B16" strokeWidth="3.5" strokeLinecap="square" aria-hidden="true" className="flex-none">
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  );
}

/** Gold corner tab with a check mark, shown on a selected tile. */
export function CornerCheck({ size = 40 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="absolute -top-[3px] -right-[3px] flex items-center justify-center bg-sel border-[3px] border-ink rounded-[0_4px_0_4px]" style={{ width: size, height: size }}>
      <CheckMark size={Math.round(size * 0.55)} />
    </span>
  );
}

export function FlagStripe() {
  return (
    <div className="flex h-1.5" aria-hidden="true">
      <div className="flex-1 bg-ink" />
      <div className="flex-1 bg-[#C8102E]" />
      <div className="flex-1 bg-[#FFC93C]" />
    </div>
  );
}
