// MonthPicker.jsx: the 12 months of the service form.
// Tap a month to choose it, tap again to remove it.
// No month chosen = the service is paid every month.

import { getShortMonthName } from "../TextFormat.js";
import { getText } from "../TextProperties.js";

const month_numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// due_months: the chosen month numbers, e.g. [3, 9] = March and September
export default function MonthPicker({ due_months, onDueMonthsChange }) {
  function onMonthTap(month_number) {
    const is_chosen = due_months.includes(month_number);
    onDueMonthsChange(
      is_chosen
        ? due_months.filter((due_month) => due_month !== month_number)
        : [...due_months, month_number],
    );
  }

  return (
    <div className="month_picker">
      <p>{getText("services.months_label")}</p>
      {month_numbers.map((month_number) => (
        <button
          key={month_number}
          type="button"
          className={due_months.includes(month_number) ? "active" : ""}
          aria-pressed={due_months.includes(month_number)}
          onClick={() => onMonthTap(month_number)}
        >
          {getShortMonthName(month_number)}
        </button>
      ))}
    </div>
  );
}
