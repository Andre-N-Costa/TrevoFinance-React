// MonthScreen.jsx: the "This month" screen.
// Shows every service as a card: still to pay first, paid at the end.
// Tapping a card (or one of its payments) opens a small form to confirm
// (or change) the amount.

import { useEffect, useState } from "react";
import PaymentForm from "../components/PaymentForm.jsx";
import ServiceCard from "../components/ServiceCard.jsx";
import {
  addMonths,
  formatMoney,
  getMonthName,
  getMonthOfDate,
  getMonthStatus,
} from "../Calculations.js";
import {
  markPaid,
  markReceived,
  unmarkPaid,
  unmarkReceived,
} from "../DataChanges.js";
import { getText } from "../TextProperties.js";

export default function MonthScreen({ app_data, setAppData, today_text }) {
  const current_month = getMonthOfDate(today_text);

  // The month on screen ("2026-12"). Starts on the current month;
  // the arrows let you go back to pay or fix a previous month.
  const [shown_month, setShownMonth] = useState(current_month);

  // The payment open in the form: { service_id, subservice_id },
  // or null when the form is closed.
  const [open_payment, setOpenPayment] = useState(null);

  // A new month started while the app was open: show it
  useEffect(() => {
    setShownMonth(current_month);
    setOpenPayment(null); // the open form was for the old month
  }, [current_month]);

  // Everything below is calculated again each time the data changes
  const month_status = getMonthStatus(app_data, shown_month);
  const to_pay_rows = month_status.rows.filter(
    (row) => row.paidCount < row.parts.length,
  );
  const paid_rows = month_status.rows.filter(
    (row) => row.paidCount === row.parts.length,
  );

  // The service and payment open in the form (if any)
  const open_row = month_status.rows.find(
    (row) => open_payment && row.service.id === open_payment.service_id,
  );
  const open_part =
    open_row &&
    open_row.parts.find(
      (part) => part.subservice.id === open_payment.subservice_id,
    );

  function changeMonth(months_to_add) {
    setShownMonth(addMonths(shown_month, months_to_add));
    setOpenPayment(null);
  }

  function onConfirmPayment(amount) {
    const { service_id, subservice_id } = open_payment;
    setAppData(
      markPaid(app_data, service_id, subservice_id, shown_month, amount),
    );
    setOpenPayment(null);
  }

  function onUnmarkPayment() {
    const { service_id, subservice_id } = open_payment;
    setAppData(unmarkPaid(app_data, service_id, subservice_id, shown_month));
    setOpenPayment(null);
  }

  // One tap on a person marks or unmarks that they paid you back
  function onMemberTap(service_id, member_row) {
    const member_id = member_row.member.id;
    if (member_row.receipt) {
      setAppData(unmarkReceived(app_data, service_id, member_id, shown_month));
    } else {
      setAppData(
        markReceived(
          app_data,
          service_id,
          member_id,
          shown_month,
          member_row.amount,
        ),
      );
    }
  }

  // A group of cards. Each group is its own grid, so small cards fill the
  // gaps next to wide ones without mixing "to pay" with "paid".
  function drawCards(rows) {
    if (rows.length === 0) return null;
    return (
      <div className="month_cards">
        {rows.map((row) => (
          <ServiceCard
            key={row.service.id}
            row={row}
            month={shown_month}
            onPaymentTap={(subservice_id) =>
              setOpenPayment({ service_id: row.service.id, subservice_id })
            }
            onMemberTap={(member_row) =>
              onMemberTap(row.service.id, member_row)
            }
          />
        ))}
      </div>
    );
  }

  return (
    <>
      <MonthHeader
        month={shown_month}
        month_status={month_status}
        onMonthChange={changeMonth}
      />

      {month_status.rows.length === 0 && (
        <p className="card muted">{getText("month.empty")}</p>
      )}
      {drawCards(to_pay_rows)}
      {drawCards(paid_rows)}

      {open_part && (
        // A different key makes React start a fresh form for each payment
        <PaymentForm
          key={open_part.subservice.id}
          payment_name={getPaymentName(open_row.service, open_part.subservice)}
          initial_amount={open_part.amount}
          is_paid={Boolean(open_part.payment)}
          onConfirm={onConfirmPayment}
          onCancel={() => setOpenPayment(null)}
          onUnmark={onUnmarkPayment}
        />
      )}
    </>
  );
}

// "Rent" for a normal service, "Home insurance · 1st instalment" for a subservice.
function getPaymentName(service, subservice) {
  return service.subservices.length > 1
    ? getText("common.subservice_name", service.name, subservice.name)
    : service.name;
}

// Top card: month name with arrows and the totals side by side.
//   ‹      December 2026      ›
//   806,48 €   180,60 €   3,00 €
//     paid      to pay   to receive
function MonthHeader({ month, month_status, onMonthChange }) {
  const missing = Math.max(month_status.expected - month_status.paid, 0);
  return (
    <div className="card">
      <div className="month-nav">
        <button
          type="button"
          aria-label={getText("month.previous")}
          onClick={() => onMonthChange(-1)}
        >
          ‹
        </button>
        <strong>{getMonthName(month)}</strong>
        <button
          type="button"
          aria-label={getText("month.next")}
          onClick={() => onMonthChange(1)}
        >
          ›
        </button>
      </div>
      <div className="month_totals">
        <MonthTotal
          amount={month_status.paid}
          label={getText("month.paid_label")}
        />
        <MonthTotal
          amount={missing}
          label={getText("month.missing_label")}
          is_late={missing > 0}
        />
        {/* Only when there are shared services */}
        {month_status.shares > 0 && (
          <MonthTotal
            amount={month_status.shares - month_status.received}
            label={getText("month.to_receive")}
          />
        )}
      </div>
    </div>
  );
}

// One total of the top card: the value with its label below.
function MonthTotal({ amount, label, is_late }) {
  return (
    <div className="month_total">
      <strong className={is_late ? "amount late" : "amount"}>
        {formatMoney(amount)}
      </strong>
      <span className="muted">{label}</span>
    </div>
  );
}
