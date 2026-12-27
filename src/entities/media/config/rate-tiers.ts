export interface IRateTier {
  /** Filled segments. */
  bar: string;
  /** Glow under the filled segments: only the top rates earn one. */
  glow: string;
  label: string;
  text: string;
}

const EMPTY_TIER: IRateTier = {
  bar: "bg-muted",
  glow: "",
  label: "без оцінки",
  text: "text-muted-foreground",
};

/**
 * The colour and the word of a rate. Bad is warm, average is neutral grey,
 * good is cool, and 10 is gold.
 */
export const getRateTier = (rate: number): IRateTier => {
  if (rate <= 0) {
    return EMPTY_TIER;
  }
  if (rate <= 2) {
    return {
      bar: "bg-rose-600",
      glow: "",
      label: "Жах",
      text: "text-rose-500",
    };
  }
  if (rate <= 4) {
    return {
      bar: "bg-orange-400",
      glow: "",
      label: "Слабко",
      text: "text-orange-400",
    };
  }
  if (rate <= 6) {
    return {
      bar: "bg-slate-400",
      glow: "",
      label: "Так собі",
      text: "text-slate-400",
    };
  }
  if (rate <= 8) {
    return {
      bar: "bg-sky-500",
      glow: "",
      label: rate === 7 ? "Добре" : "Дуже добре",
      text: "text-sky-500",
    };
  }
  if (rate === 9) {
    return {
      bar: "bg-linear-to-r from-indigo-500 to-violet-500",
      glow: "shadow-[0_0_8px] shadow-violet-500/50",
      label: "Чудово",
      text: "text-violet-500",
    };
  }
  return {
    bar: "bg-linear-to-r from-amber-300 via-yellow-400 to-amber-500",
    glow: "shadow-[0_0_12px] shadow-amber-400/60",
    label: "Шедевр ✦",
    text: "text-amber-400",
  };
};
