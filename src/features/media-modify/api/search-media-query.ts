export const SEARCH_MEDIA_QUERY = `
  query SearchAnime($search: String) {
    Page(perPage: 10) {
      media(search: $search, type: ANIME) {
        id
        title {
          english
          native
        }
        episodes
        bannerImage
        coverImage {
          extraLarge
        }
        genres
        format
        season
        seasonYear
        startDate {
          year
        }
        relations {
          edges {
            relationType(version: 2)
            node {
              id
              type
              title {
                english
                native
              }
            }
          }
        }
      }
    }
  }
`;
