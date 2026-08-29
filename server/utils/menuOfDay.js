export function buildAvailableMenuWhere(date) {
  return { date, dish: { isAvailable: true } };
}
