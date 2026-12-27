interface ICounts {
  totalEpisodes?: number;
  viewedCount?: number;
  watchedEpisodes?: number;
}

/**
 * The counts of a title marked completed: every episode watched and at least
 * one view. The edit form and the card menu both fill them this way.
 */
export const getCompletedCounts = ({
  totalEpisodes,
  viewedCount,
  watchedEpisodes,
}: ICounts) => ({
  viewedCount: Math.max(viewedCount ?? 0, 1),
  watchedEpisodes: totalEpisodes || watchedEpisodes,
});
