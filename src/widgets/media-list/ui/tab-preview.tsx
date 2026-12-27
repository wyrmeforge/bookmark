import Image from "next/image";

/** Fanned behind the newest poster: left, then right. */
const FAN = [
  { x: 0, rotate: 0 },
  { x: -14, rotate: -9 },
  { x: 14, rotate: 9 },
] as const;

const pluralTitles = (count: number) => {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) {
    return "тайтлів";
  }
  if (last === 1) {
    return "тайтл";
  }
  if (last >= 2 && last <= 4) {
    return "тайтли";
  }
  return "тайтлів";
};

interface TabPreviewProps {
  count: number;
  previews: string[];
  shortcut: number;
}

/** What the tooltip of a list tab shows: its newest posters and its key. */
export const TabPreview = ({ count, previews, shortcut }: TabPreviewProps) => (
  <div className="flex items-center gap-3">
    {previews.length > 0 && (
      <div className="relative h-16 w-16 shrink-0">
        {previews.map((src, idx) => (
          <Image
            alt=""
            className="absolute top-0 left-1/2 h-16 w-11 rounded-sm object-cover shadow-md ring-1 ring-black/50"
            height={64}
            key={`${src}-${idx}`}
            sizes="44px"
            src={src}
            style={{
              transform: `translateX(calc(-50% + ${FAN[idx].x}px)) rotate(${FAN[idx].rotate}deg)`,
              zIndex: previews.length - idx,
            }}
            width={44}
          />
        ))}
      </div>
    )}
    <div className="flex flex-col gap-1 text-xs">
      <span className="text-white">
        {count} {pluralTitles(count)}
      </span>
      {previews.length > 0 && (
        <span className="text-muted-foreground">Останні додані</span>
      )}
      <span className="text-muted-foreground">
        Клавіша{" "}
        <kbd className="rounded border border-gray-500 px-1 font-mono text-[10px] text-white">
          {shortcut}
        </kbd>
      </span>
    </div>
  </div>
);
