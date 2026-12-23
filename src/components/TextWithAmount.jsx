// TextWithAmount.jsx: a text with an amount in bold inside it.
//
//   next.total=Estimated total: {0}
//   <TextWithAmount text_key="next.total" amount={921.19} />
//     -> Estimated total: <strong>921,19 €</strong>
//
// getText() can only put plain text in {0}, so here we cut the text at {0}
// and draw the <strong> between the two pieces.

import { formatMoney } from "../Calculations.js";
import { getText } from "../TextProperties.js";

export default function TextWithAmount({ text_key, amount }) {
  const [text_before, text_after] = getText(text_key).split("{0}");
  return (
    <>
      {text_before}
      <strong>{formatMoney(amount)}</strong>
      {text_after}
    </>
  );
}
