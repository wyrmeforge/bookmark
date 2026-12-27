const MEDIA_CARD_FIELDS = `
  id
  type
  format
  seasonYear
  title {
    english
    romaji
  }
  coverImage {
    large
  }
`;

export const ANIME_DETAILS_QUERY = `
  query AnimeDetails($id: Int) {
    Media(id: $id, type: ANIME) {
      id
      siteUrl
      title {
        english
        romaji
        native
      }
      description(asHtml: false)
      coverImage {
        extraLarge
        color
      }
      bannerImage
      format
      status(version: 2)
      episodes
      duration
      season
      seasonYear
      startDate {
        year
        month
        day
      }
      endDate {
        year
        month
        day
      }
      averageScore
      popularity
      genres
      source(version: 3)
      countryOfOrigin
      trailer {
        id
        site
      }
      nextAiringEpisode {
        episode
        airingAt
      }
      externalLinks {
        id
        url
        site
        type
        color
      }
      tags {
        id
        name
        rank
        isGeneralSpoiler
        isMediaSpoiler
      }
      characters(sort: [ROLE, RELEVANCE, ID], perPage: 12) {
        edges {
          role
          node {
            id
            name {
              full
            }
            image {
              medium
            }
          }
          voiceActors(language: JAPANESE, sort: [RELEVANCE, ID]) {
            id
            name {
              full
            }
          }
        }
      }
      studios(isMain: true) {
        nodes {
          id
          name
        }
      }
      relations {
        edges {
          relationType(version: 2)
          node {
            ${MEDIA_CARD_FIELDS}
          }
        }
      }
      recommendations(perPage: 12, sort: RATING_DESC) {
        nodes {
          mediaRecommendation {
            ${MEDIA_CARD_FIELDS}
          }
        }
      }
    }
  }
`;

/** Only what the tab's title needs, asked on the server. */
export const ANIME_TITLE_QUERY = `
  query AnimeTitle($id: Int) {
    Media(id: $id, type: ANIME) {
      title {
        english
        romaji
      }
      description(asHtml: false)
      coverImage {
        large
      }
    }
  }
`;
