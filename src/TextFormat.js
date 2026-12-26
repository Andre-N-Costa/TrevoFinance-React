// TextFormat.js: turns values into the text shown on screen
// (money, months, dates and names).
// The words come from the .properties files, with getText.

import { getSortedSubservices } from "./Calculations.js";
import { getText } from "./TextProperties.js";

// ---------- Money ----------

// 698.99 -> "698,99" (format from common.locale)
export function formatAmount(amount) {
  return amount.toLocaleString(getText("common.locale"), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// 698.99 -> "698,99 €" (format from common.money)
export function formatMoney(amount) {
  return getText("common.money", formatAmount(amount));
}

// ---------- Months and dates ----------

// Nice name for the screen: "2026-12" -> "December 2026"
// The language comes from common.locale in the properties file.
export function getMonthName(month) {
  const [year, month_number] = month.split("-").map(Number);
  const month_name = new Date(year, month_number - 1, 1).toLocaleString(
    getText("common.locale"),
    { month: "long" },
  );
  // "dezembro" -> "Dezembro" (Portuguese months start in lower case)
  const first_letter = month_name.charAt(0).toUpperCase();
  return `${first_letter}${month_name.substring(1)} ${year}`;
}

// Short name of a month number, for buttons and lists: 3 -> "mar"
export function getShortMonthName(month_number) {
  const month_name = new Date(2026, month_number - 1, 1).toLocaleString(
    getText("common.locale"),
    { month: "short" },
  );
  return month_name.replace(".", ""); // some browsers write "mar."
}

// A text with the day and month of a saved date:
// getDateText("history.payment_date", "2026-12-05") -> "paid on 05/12"
export function getDateText(text_key, date_text) {
  const [year, month_number, day_number] = date_text.split("-");
  return getText(text_key, day_number, month_number);
}

// ---------- Services ----------

// "Electricity", or "Home insurance · 1st instalment" when there is a second
// name (of a subservice or a person).
export function getFullName(service_name, second_name) {
  const main_name = service_name || getText("history.deleted_service");
  return second_name
    ? getText("common.subservice_name", main_name, second_name)
    : main_name;
}

// "day 5" for a normal service, "2 payments (days 5, 20)" with subservices.
export function getDaysText(service) {
  const subservices = getSortedSubservices(service);
  if (subservices.length === 1) {
    return getText("services.due_day", subservices[0].dueDay);
  }
  const days_text = subservices
    .map((subservice) => subservice.dueDay)
    .join(", ");
  return getText("services.subservices_summary", subservices.length, days_text);
}

// "mar, set" for a service paid only in some months.
export function getMonthsText(service) {
  // Saved in the order they were tapped, so put them in calendar order first
  const sorted_months = [...service.dueMonths].sort(
    (first_month, second_month) => first_month - second_month,
  );
  return sorted_months.map(getShortMonthName).join(", ");
}
