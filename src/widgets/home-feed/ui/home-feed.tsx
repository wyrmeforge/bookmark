"use client";

import { useHomeFeed } from "../api/use-home-feed";
import { FeedRow } from "./feed-row";

export const HomeFeed = () => {
  const { trending, season, isLoading, isError } = useHomeFeed();

  if (isError) {
    return (
      <p className="text-muted-foreground py-10 text-center text-sm">
        Не вдалося завантажити дані з AniList. Спробуйте оновити сторінку.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <FeedRow isLoading={isLoading} items={trending} title="Зараз у тренді" />
      <FeedRow
        isLoading={isLoading}
        items={season}
        title="Популярне цього сезону"
      />
    </div>
  );
};
