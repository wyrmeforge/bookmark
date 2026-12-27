import type { PropsWithChildren, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

interface PanelSectionProps extends PropsWithChildren {
  action?: ReactNode;
  title: string;
}

export const PanelSection = ({
  title,
  action,
  children,
}: PanelSectionProps) => (
  <section className="flex flex-col gap-2">
    <div className="flex items-center justify-between">
      <h3 className="text-muted-foreground text-xs tracking-wider uppercase">
        {title}
      </h3>
      {action}
    </div>
    {children}
  </section>
);

interface ChipProps extends PropsWithChildren {
  isActive: boolean;
  onClick: () => void;
}

export const Chip = ({ isActive, onClick, children }: ChipProps) => (
  <button
    aria-pressed={isActive}
    className={cn(
      "text-muted-foreground cursor-pointer rounded-full border border-gray-500 px-2.5 py-1 text-xs whitespace-nowrap transition-colors hover:border-white hover:text-white",
      { "border-white bg-white text-black hover:text-black": isActive }
    )}
    onClick={onClick}
    type="button"
  >
    {children}
  </button>
);
