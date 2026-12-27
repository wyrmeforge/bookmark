import type { TEpisodeRange, TMediaFormat } from "../model/types";

const GENRE_LABELS: Record<string, string> = {
  Action: "Бойовик",
  Adventure: "Пригоди",
  Comedy: "Комедія",
  Drama: "Драма",
  Ecchi: "Еччі",
  Fantasy: "Фентезі",
  Hentai: "Хентай",
  Horror: "Жахи",
  "Mahou Shoujo": "Махо-сьодзьо",
  Mecha: "Меха",
  Music: "Музика",
  Mystery: "Детектив",
  Psychological: "Психологічне",
  Romance: "Романтика",
  "Sci-Fi": "Фантастика",
  "Slice of Life": "Повсякденність",
  Sports: "Спорт",
  Supernatural: "Надприродне",
  Thriller: "Трилер",
};

const COUNTRY_LABELS: Record<string, string> = {
  JP: "Японія",
  CN: "Китай",
  KR: "Корея",
  TW: "Тайвань",
};

export const MEDIA_FORMAT_LABELS: Record<TMediaFormat, string> = {
  TV: "TV",
  TV_SHORT: "TV Short",
  MOVIE: "Фільм",
  SPECIAL: "Спешл",
  OVA: "OVA",
  ONA: "ONA",
  MUSIC: "Кліп",
};

export const EPISODE_RANGE_LABELS: Record<TEpisodeRange, string> = {
  single: "1 серія",
  short: "2–13",
  medium: "14–26",
  long: "27+",
};

/** AniList genre in Ukrainian; unknown genres keep their AniList name. */
export const getGenreLabel = (genre: string) => GENRE_LABELS[genre] ?? genre;

/** Country of origin in Ukrainian; unknown codes stay as they are. */
export const getCountryLabel = (code: string) => COUNTRY_LABELS[code] ?? code;
