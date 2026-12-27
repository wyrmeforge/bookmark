/** «1 частина», «3 частини», «5 частин». */
export const pluralParts = (count: number) => {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) {
    return "частин";
  }
  if (last === 1) {
    return "частина";
  }
  if (last >= 2 && last <= 4) {
    return "частини";
  }
  return "частин";
};
