/** First day of Ramadan 1448 AH (expected). Change this one line if the moon sighting moves it: the home page counter and Knowlege TV both use it. */
export const RAMADAN_START = "2027-02-08";
export const RAMADAN_DAYS = 30;

/** Midnight at the start of Ramadan, and at its end, in the visitor's own time zone. */
export function ramadanDates() {
  const [y, m, d] = RAMADAN_START.split("-").map(Number);
  return { start: new Date(y, m - 1, d), end: new Date(y, m - 1, d + RAMADAN_DAYS) };
}
