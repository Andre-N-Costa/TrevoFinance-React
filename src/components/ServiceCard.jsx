// ServiceCard.jsx: the card of one service in the "This month" screen.
//
// A normal service is a small card:
//   [overdue (day 10)]
//   Electricity
//   48,20 €
// A service with subservices, or with people who pay you back, is a wide card
// with one button per payment and one per person:
//   [1 of 2 paid]
//   Home insurance                      205,00 €
//   [1st instalment ✓ 102,50 €] [2nd instalment · due on day 28 · 102,50 €]
//   (✓ Ana · 3,00 €) (Rui · 3,00 €)
//   Your real cost 199,00 € · 3,00 € still to receive

import DirectDebitIcon from "./DirectDebitIcon.jsx";
import Icon from "./Icon.jsx";
import { formatMoney, getDayAndMonth, isOverdue } from "../Calculations.js";
import { getText } from "../TextProperties.js";

// row: one row of getMonthStatus() (see Calculations.js).
// onPaymentTap(subservice_id): a payment was tapped.
// onMemberTap(member_row): a person was tapped.
export default function ServiceCard({ row, month, onPaymentTap, onMemberTap }) {
  const { service, parts, members } = row;
  const has_many_parts = parts.length > 1;
  const status = has_many_parts
    ? getGroupStatus(row, month)
    : getPartStatus(parts[0], month);

  // The first line is the same on every card
  const card_top = (
    <span className="card_top">
      <span className={`chip ${status.class_name}`}>{status.text}</span>
      {service.isDirectDebit && <DirectDebitIcon />}
    </span>
  );

  if (!has_many_parts && members.length === 0) {
    return (
      <button
        className={`month_card ${status.class_name}`}
        type="button"
        onClick={() => onPaymentTap(parts[0].subservice.id)}
      >
        {card_top}
        <span className="card_name">{service.name}</span>
        <span className="card_amount amount">{formatMoney(row.amount)}</span>
      </button>
    );
  }

  const card_title = (
    <>
      {card_top}
      <span className="card_line">
        <span className="card_name">{service.name}</span>
        <span className="card_amount amount">{formatMoney(row.amount)}</span>
      </span>
    </>
  );

  return (
    <div className={`month_card wide ${status.class_name}`}>
      {has_many_parts ? (
        <>
          {/* Each payment has its own button, so the title is not one */}
          <div className="card_title">{card_title}</div>
          <div className="card_parts">
            {parts.map((part) => (
              <PartButton
                key={part.subservice.id}
                part={part}
                month={month}
                onTap={() => onPaymentTap(part.subservice.id)}
              />
            ))}
          </div>
        </>
      ) : (
        <button
          className="card_title"
          type="button"
          onClick={() => onPaymentTap(parts[0].subservice.id)}
        >
          {card_title}
        </button>
      )}
      {members.length > 0 && <Members row={row} onMemberTap={onMemberTap} />}
    </div>
  );
}

// One payment of a service with subservices (a tick when it is paid).
function PartButton({ part, month, onTap }) {
  const status = getPartStatus(part, month);
  return (
    <button
      className={`card_part ${status.class_name}`}
      type="button"
      onClick={onTap}
    >
      <span className="part_name">{part.subservice.name}</span>
      <span className="part_status">{part.payment ? "✓" : status.text}</span>
      <span className="amount">{formatMoney(part.amount)}</span>
    </button>
  );
}

// The people of a shared service, and what it really costs you.
function Members({ row, onMemberTap }) {
  const missing = row.shares - row.received;
  return (
    <>
      <div className="card_members">
        {row.members.map((member_row) => (
          <button
            key={member_row.member.id}
            className={
              member_row.receipt ? "card_member received" : "card_member"
            }
            type="button"
            onClick={() => onMemberTap(member_row)}
          >
            {member_row.receipt && "✓ "}
            {member_row.member.name} ·{" "}
            <span className="amount">{formatMoney(member_row.amount)}</span>
          </button>
        ))}
      </div>
      <div className="card_real_cost">
        <Icon name="money_receive" />{" "}
        {getText("month.real_cost")}{" "}
        <strong className="amount">{formatMoney(row.realCost)}</strong> ·{" "}
        {missing > 0
          ? getText("month.missing", formatMoney(missing))
          : getText("month.all_received")}
      </div>
    </>
  );
}

// Text and colour of one payment.
// class_name: "paid" (green), "late" (red) or "due" (orange), see Styles.css.
function getPartStatus(part, month) {
  const { subservice, payment } = part;
  if (payment) {
    const paid_date = getDayAndMonth(payment.paidAt);
    return {
      text: getText("month.payment_date", paid_date.day, paid_date.month),
      class_name: "paid",
    };
  }
  if (isOverdue(subservice, month)) {
    return {
      text: getText("month.overdue", subservice.dueDay),
      class_name: "late",
    };
  }
  return { text: getText("month.due", subservice.dueDay), class_name: "due" };
}

// Text and colour of a service with subservices: "1 of 2 paid",
// red if one of the missing payments is overdue, green when all are paid.
function getGroupStatus(row, month) {
  const text = getText("month.paid_count", row.paidCount, row.parts.length);
  if (row.paidCount === row.parts.length) return { text, class_name: "paid" };
  const is_late = row.parts.some(
    (part) => !part.payment && isOverdue(part.subservice, month),
  );
  return { text, class_name: is_late ? "late" : "due" };
}
