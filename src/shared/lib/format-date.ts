const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** 26.12.2026 */
export const formatDate = (date: number) => dateFormat.format(date);
