"use client";

import { useReverification, useSession, useUser } from "@clerk/nextjs";
import type { SessionWithActivitiesResource } from "@clerk/nextjs/types";
import { MonitorIcon, SmartphoneIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { toastClerkError } from "../model/clerk-error";
import { Section } from "@/shared/ui/section";

const dateTimeFormat = new Intl.DateTimeFormat("uk-UA", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const describe = ({ latestActivity: a }: SessionWithActivitiesResource) => {
  const browser = [a.browserName, a.browserVersion].filter(Boolean).join(" ");
  const place = [a.city, a.country].filter(Boolean).join(", ");
  return {
    title: [a.deviceType, browser].filter(Boolean).join(" · ") || "Пристрій",
    details: [a.ipAddress, place].filter(Boolean).join(" · "),
  };
};

export const SessionsSection = () => {
  const { user } = useUser();
  const { session: current } = useSession();
  const [sessions, setSessions] = useState<SessionWithActivitiesResource[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) {
      return;
    }
    try {
      setSessions(await user.getSessions());
    } catch (err) {
      toastClerkError(err, "Не вдалося завантажити пристрої");
    }
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const revokeSession = useReverification(
    (session: SessionWithActivitiesResource) => session.revoke()
  );

  const revoke = async (session: SessionWithActivitiesResource) => {
    try {
      await revokeSession(session);
      setSessions((prev) => prev.filter(({ id }) => id !== session.id));
      toast.success("Пристрій вийшов з акаунта");
    } catch (err) {
      toastClerkError(err, "Не вдалося завершити сесію");
    }
  };

  // The current session first, then the most recently active.
  const sorted = sessions
    .filter(({ status }) => status === "active")
    .sort(
      (a, b) =>
        Number(b.id === current?.id) - Number(a.id === current?.id) ||
        b.lastActiveAt.getTime() - a.lastActiveAt.getTime()
    );

  return (
    <Section
      description="Де зараз виконано вхід у ваш акаунт"
      title="Активні пристрої"
    >
      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-white/10">
          {sorted.map((session) => {
            const isCurrent = session.id === current?.id;
            const { title, details } = describe(session);
            const Icon = session.latestActivity.isMobile
              ? SmartphoneIcon
              : MonitorIcon;

            return (
              <li
                className="flex items-center justify-between gap-2 py-2"
                key={session.id}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon className="text-muted-foreground size-5 shrink-0" />
                  <div className="flex min-w-0 flex-col">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm">{title}</span>
                      {isCurrent && (
                        <Badge variant="secondary">Цей пристрій</Badge>
                      )}
                    </div>
                    <span className="text-muted-foreground truncate text-xs">
                      {[details, dateTimeFormat.format(session.lastActiveAt)]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </div>
                </div>
                {!isCurrent && (
                  <Button
                    onClick={() => revoke(session)}
                    size="sm"
                    variant="ghost"
                  >
                    Вийти
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
};
