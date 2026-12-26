// Dates.js: works with dates and months. It never makes text to show on screen
// (that is TextFormat.js).
//
// The data keeps a month as "2026-12" and a day as "2026-12-16".

// Month of a date as text: new Date(2026, 11, 16) -> "2026-12"
export function getMonthKey(date = new Date()) {
  const month_number = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month_number}`;
}

// Today as text: "2026-12-16" (the format saved in paidAt and receivedAt)
export function getTodayText() {
  const today = new Date();
  const day_number = String(today.getDate()).padStart(2, "0"); // 5 -> "05"
  return `${getMonthKey(today)}-${day_number}`;
}

// The month of a date text: "2026-12-16" -> "2026-12"
export function getMonthOfDate(date_text) {
  return date_text.slice(0, 7);
}

// Move a month forward or back: addMonths("2026-12", 1) -> "2027-01"
export function addMonths(month, months_to_add) {
  const [year, month_number] = month.split("-").map(Number);
  return getMonthKey(new Date(year, month_number - 1 + months_to_add, 1));
}
