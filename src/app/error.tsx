"use client";

import { useEffect } from "react";
import { Button } from "@/shared/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-dvh w-full flex-col items-center justify-center gap-4">
      <h2 className="text-xl font-semibold">Щось пішло не так!</h2>
      <Button onClick={reset} variant="outline">
        Спробуйте ще раз
      </Button>
    </div>
  );
}
