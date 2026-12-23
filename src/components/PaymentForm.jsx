// PaymentForm.jsx: the small form to mark a payment as paid,
// or to change or undo a payment that was already made.

import { useEffect, useRef, useState } from "react";
import AmountInput from "./AmountInput.jsx";
import Icon from "./Icon.jsx";
import { getText } from "../TextProperties.js";

export default function PaymentForm({
  payment_name,
  initial_amount,
  is_paid,
  onConfirm,
  onCancel,
  onUnmark,
}) {
  const [cents, setCents] = useState(Math.round(initial_amount * 100));
  const [error_text, setErrorText] = useState("");
  const form_ref = useRef(null);

  // When the form opens (only then: []), scroll until it is visible
  useEffect(() => {
    form_ref.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, []);

  function onSubmit(submit_event) {
    submit_event.preventDefault(); // stop the page from reloading
    if (cents <= 0) {
      setErrorText(getText("month.invalid_amount"));
      return;
    }
    onConfirm(cents / 100);
  }

  return (
    <form className="card" ref={form_ref} onSubmit={onSubmit}>
      <h2>
        {getText(
          is_paid ? "month.edit_payment_title" : "month.pay_title",
          payment_name,
        )}
      </h2>
      <label>
        {getText("month.amount_label")}
        <AmountInput cents={cents} onCentsChange={setCents} />
      </label>

      {error_text && (
        <p className="form_error" role="alert">
          {error_text}
        </p>
      )}

      <button className="primary" type="submit">
        <Icon name="money_send" />{" "}
        {getText(is_paid ? "common.save" : "month.confirm")}
      </button>
      <button className="secondary" type="button" onClick={onCancel}>
        {getText("common.cancel")}
      </button>
      {is_paid && (
        <button className="danger" type="button" onClick={onUnmark}>
          {getText("month.unmark")}
        </button>
      )}
    </form>
  );
}
