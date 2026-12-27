const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const shortDateFormat = new Intl.DateTimeFormat("uk-UA", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const relativeFormat = new Intl.RelativeTimeFormat("uk-UA", {
  numeric: "auto",
});

const DAY = 24 * 60 * 60 * 1000;

/** 26.12.2026 */
export const formatDate = (date: number) => dateFormat.format(date);

/** «сьогодні», «вчора», «5 днів тому», «3 тижні тому»; older: «12 бер. 2026 р.» */
export const formatRelativeDate = (date: number, now = Date.now()) => {
  const days = Math.floor((now - date) / DAY);

  if (days < 7) {
    return relativeFormat.format(-days, "day");
  }
  if (days < 30) {
    return relativeFormat.format(-Math.floor(days / 7), "week");
  }
  return shortDateFormat.format(date);
};
