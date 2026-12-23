// HistoryScreen.jsx: the "History" screen.
// Shows the total paid in every month, newest first, with a bar to compare.
// Tapping a month shows what was paid in it.

import { useState } from "react";
import TotalsCard from "../components/TotalsCard.jsx";
import {
  formatMoney,
  getDayAndMonth,
  getHistory,
  getMonthName,
  getMonthPayments,
  getMonthReceipts,
} from "../Calculations.js";
import { getText } from "../TextProperties.js";

export default function HistoryScreen({ app_data }) {
  // The month opened to show its payments ("2026-12"), or null.
  const [opened_month, setOpenedMonth] = useState(null);

  const history = getHistory(app_data);
  // Everything paid since the first month
  const total_paid = history.reduce(
    (total, month_total) => total + month_total.total,
    0,
  );
  // The biggest month fills the whole bar; the others are a percentage of it.
  const biggest_total = Math.max(
    ...history.map((month_total) => month_total.total),
  );

  return (
    <>
      <TotalsCard
        totals={[
          { label: getText("history.total_label"), value: formatMoney(total_paid) },
        ]}
      />
      <div className="card list">
        {history.length === 0 && (
          <p className="muted">{getText("history.empty")}</p>
        )}
        {history.map((month_total) => {
          const is_open = month_total.month === opened_month;
          return (
            <MonthRow
              key={month_total.month}
              app_data={app_data}
              month_total={month_total}
              bar_percent={
                biggest_total ? (month_total.total / biggest_total) * 100 : 0
              }
              is_open={is_open}
              onTap={() => setOpenedMonth(is_open ? null : month_total.month)}
            />
          );
        })}
      </div>
    </>
  );
}

// One month: name, total and bar. When open, its payments are below it.
function MonthRow({ app_data, month_total, bar_percent, is_open, onTap }) {
  return (
    <>
      <button
        className="row history-row"
        type="button"
        aria-expanded={is_open}
        onClick={onTap}
      >
        <span className="history_month">{getMonthName(month_total.month)}</span>
        <span className="amount">{formatMoney(month_total.total)}</span>
        <span className="bar-track">
          <span style={{ width: `${bar_percent}%` }} />
        </span>
      </button>
      {is_open && <MonthDetail app_data={app_data} month={month_total.month} />}
    </>
  );
}

// The payments of the opened month, then the money people gave you back
// (or still owe you) for shared services:
//   Electricity     paid on 05/12        48,20 €
//   Spotify · Ana   received on 06/12   +3,00 €
//   Spotify · Rui   not received         3,00 €
// These lists never change order, so their position works as the "key".
function MonthDetail({ app_data, month }) {
  return (
    <div className="month-detail">
      {getMonthPayments(app_data, month).map((payment, payment_index) => (
        <DetailRow
          key={`payment-${payment_index}`}
          name={getFullName(payment.name, payment.subserviceName)}
          status_text={getDateText("history.payment_date", payment.paidAt)}
          amount_text={formatMoney(payment.amount)}
        />
      ))}
      {getMonthReceipts(app_data, month).map((receipt, receipt_index) => {
        const amount_text = formatMoney(receipt.amount);
        return (
          <DetailRow
            key={`receipt-${receipt_index}`}
            name={getFullName(receipt.name, receipt.memberName)}
            status_text={
              receipt.receivedAt
                ? getDateText("history.received_date", receipt.receivedAt)
                : getText("history.owed")
            }
            is_owed={!receipt.receivedAt}
            amount_text={
              receipt.receivedAt
                ? getText("history.received_amount", amount_text)
                : amount_text
            }
          />
        );
      })}
    </div>
  );
}

function DetailRow({ name, status_text, amount_text, is_owed }) {
  return (
    <div className="detail-row">
      <span>{name}</span>
      <span className={is_owed ? "late" : "muted"}>{status_text}</span>
      <span className="amount">{amount_text}</span>
    </div>
  );
}

// "Electricity", or "Home insurance · 1st instalment" when there is a second name.
function getFullName(service_name, second_name) {
  const main_name = service_name || getText("history.deleted_service");
  return second_name
    ? getText("common.subservice_name", main_name, second_name)
    : main_name;
}

// getDateText("history.payment_date", "2026-12-05") -> "paid on 05/12"
function getDateText(text_key, date_text) {
  const date = getDayAndMonth(date_text);
  return getText(text_key, date.day, date.month);
}
