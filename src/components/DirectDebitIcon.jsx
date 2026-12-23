// DirectDebitIcon.jsx: a purple circle with two arrows going round
// (= paid automatically every month). Shown on the "This month" cards.

import Icon from "./Icon.jsx";
import { getText } from "../TextProperties.js";

export default function DirectDebitIcon() {
  const label_text = getText("common.direct_debit_short");
  return (
    <span
      className="direct_debit_icon"
      role="img"
      title={label_text}
      aria-label={label_text}
    >
      <Icon name="refresh" />
    </span>
  );
}
