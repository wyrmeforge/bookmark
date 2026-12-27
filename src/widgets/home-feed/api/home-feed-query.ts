const MEDIA_FIELDS = `
  id
  title {
    english
    romaji
  }
  coverImage {
    extraLarge
  }
  averageScore
  format
  episodes
`;

export const HOME_FEED_QUERY = `
  query HomeFeed($season: MediaSeason, $seasonYear: Int, $perPage: Int) {
    trending: Page(perPage: $perPage) {
      media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
        ${MEDIA_FIELDS}
      }
    }
    season: Page(perPage: $perPage) {
      media(
        type: ANIME
        season: $season
        seasonYear: $seasonYear
        sort: POPULARITY_DESC
        isAdult: false
      ) {
        ${MEDIA_FIELDS}
      }
    }
  }
`;
