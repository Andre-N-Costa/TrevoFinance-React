// DirectDebitIcon.jsx: a purple circle with two arrows going round
// (= paid automatically every month). Shown on the "This month" cards.
//
// It is written in SVG, a drawing language that the browser understands:
//   <circle>    a circle: cx, cy = centre, r = size (radius)
//   <polyline>  a line through some points: "x,y x,y x,y"
// The drawing is 24 x 24 units: (0,0) is the top left corner.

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
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill="#5e5ce6" />
        <g
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Top arrow, pointing right: the line and its head */}
          <polyline points="7,11 7,9.5 17,9.5" />
          <polyline points="14.5,7 17,9.5 14.5,12" />
          {/* Bottom arrow, pointing left: the line and its head */}
          <polyline points="17,13 17,14.5 7,14.5" />
          <polyline points="9.5,12 7,14.5 9.5,17" />
        </g>
      </svg>
    </span>
  );
}
