export const AIRING_STATUS_LABELS: Record<string, string> = {
  FINISHED: "Завершено",
  RELEASING: "Виходить",
  NOT_YET_RELEASED: "Анонс",
  CANCELLED: "Скасовано",
  HIATUS: "Перерва",
};

export const SEASON_LABELS: Record<string, string> = {
  WINTER: "Зима",
  SPRING: "Весна",
  SUMMER: "Літо",
  FALL: "Осінь",
};

export const SOURCE_LABELS: Record<string, string> = {
  ORIGINAL: "Оригінал",
  MANGA: "Манга",
  LIGHT_NOVEL: "Ранобе",
  VISUAL_NOVEL: "Візуальна новела",
  VIDEO_GAME: "Відеогра",
  GAME: "Гра",
  NOVEL: "Роман",
  WEB_NOVEL: "Веб-новела",
  DOUJINSHI: "Додзінсі",
  ANIME: "Аніме",
  LIVE_ACTION: "Фільм",
  COMIC: "Комікс",
  MULTIMEDIA_PROJECT: "Мультимедійний проєкт",
  PICTURE_BOOK: "Книжка з картинками",
  OTHER: "Інше",
};

export const RELATION_LABELS: Record<string, string> = {
  PREQUEL: "Приквел",
  SEQUEL: "Сиквел",
  PARENT: "Основна історія",
  SIDE_STORY: "Побічна історія",
  SPIN_OFF: "Спін-оф",
  ALTERNATIVE: "Альтернатива",
  SUMMARY: "Підсумок",
  COMPILATION: "Компіляція",
  CONTAINS: "Містить",
  CHARACTER: "Спільні персонажі",
  SOURCE: "Першоджерело",
  ADAPTATION: "Адаптація",
  OTHER: "Інше",
};

/** Relations in the order a viewer follows a franchise. */
export const RELATION_ORDER = [
  "PREQUEL",
  "SEQUEL",
  "PARENT",
  "SIDE_STORY",
  "SPIN_OFF",
  "ALTERNATIVE",
  "SUMMARY",
  "COMPILATION",
  "CONTAINS",
  "CHARACTER",
  "OTHER",
];

export const CHARACTER_ROLE_LABELS: Record<string, string> = {
  MAIN: "Головний",
  SUPPORTING: "Другорядний",
  BACKGROUND: "Епізодичний",
};

export const LINK_TYPE_LABELS: Record<string, string> = {
  STREAMING: "Дивитися",
  INFO: "Інформація",
  SOCIAL: "Соцмережі",
};
