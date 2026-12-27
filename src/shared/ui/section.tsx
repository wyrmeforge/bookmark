import type { PropsWithChildren, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

interface ISectionProps {
  action?: ReactNode;
  className?: string;
  description?: string;
  title: string;
}

export const Section = ({
  title,
  description,
  action,
  className,
  children,
}: PropsWithChildren<ISectionProps>) => (
  <section
    className={cn(
      "flex flex-col gap-4 rounded-xl border border-white/10 bg-black/40 p-4 md:p-6",
      className
    )}
  >
    <header className="flex items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold">{title}</h2>
        {description && (
          <p className="text-muted-foreground text-sm">{description}</p>
        )}
      </div>
      {action}
    </header>
    {children}
  </section>
);
