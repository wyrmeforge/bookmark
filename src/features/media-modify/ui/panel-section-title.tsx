import type { ReactNode } from "react";

/** The small caps heading of a section in the details panel. */
export const PanelSectionTitle = ({ children }: { children: ReactNode }) => (
  <h4 className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
    {children}
  </h4>
);
