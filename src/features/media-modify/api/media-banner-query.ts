export const MEDIA_BANNER_QUERY = `
  query MediaBanner($id: Int) {
    Media(id: $id, type: ANIME) {
      bannerImage
    }
  }
`;
