// AmountInput.jsx: "ATM-style" money field.
// You only type digits. Each new digit enters on the right as cents:
//
//   type 1  ->  0,01
//   type 2  ->  0,12
//   type 5  ->  1,25
//   delete  ->  0,12
//
// It does not keep the value itself: the parent keeps it, in cents
// (a whole number, which avoids rounding errors), and gives it back:
//
//   <AmountInput cents={cents} onCentsChange={setCents} />

import { formatAmount } from "../Calculations.js";

const max_digits = 9; // up to 9 999 999,99 €

// "12,50" -> "1250": throws away everything that is not 0-9.
function keepOnlyDigits(text) {
  return text
    .split("")
    .filter((character) => "0123456789".includes(character))
    .join("");
}

// Keep the cursor at the end, so new digits always go on the right.
function moveCursorToEnd(amount_input) {
  const text_length = amount_input.value.length;
  amount_input.setSelectionRange(text_length, text_length);
}

export default function AmountInput({ cents, onCentsChange }) {
  function onTextChange(change_event) {
    const digits = keepOnlyDigits(change_event.target.value);
    onCentsChange(Number(digits.slice(-max_digits))); // the last 9 digits
  }

  function onFocus(focus_event) {
    const amount_input = focus_event.target;
    // Wait a moment: the browser places its own cursor right after the focus
    setTimeout(() => moveCursorToEnd(amount_input), 0);
  }

  return (
    <input
      className="amount-input"
      inputMode="numeric" // iPhone shows the digits-only keyboard
      autoComplete="off"
      value={formatAmount(cents / 100)}
      onChange={onTextChange}
      onFocus={onFocus}
      onClick={(click_event) => moveCursorToEnd(click_event.target)}
    />
  );
}
