// Calculations.js: only does math on the data. It never saves and never draws.
// The screens call these functions with app_data and show the result.

import { getText } from "./TextProperties.js";

// ---------- Months ----------

// Month of a date as text: new Date(2026, 11, 16) -> "2026-12"
export function getMonthKey(date = new Date()) {
  const month_number = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month_number}`;
}

// Today as text: "2026-12-16" (the format saved in paidAt and receivedAt)
export function getTodayText() {
  const today = new Date();
  const day_number = String(today.getDate()).padStart(2, "0"); // 5 -> "05"
  return `${getMonthKey(today)}-${day_number}`;
}

// The month of a date text: "2026-12-16" -> "2026-12"
export function getMonthOfDate(date_text) {
  return date_text.slice(0, 7);
}

// Day and month of a saved date, to show on screen:
// getDayAndMonth("2026-12-05") -> { day: "05", month: "12" }
export function getDayAndMonth(date_text) {
  const date_parts = date_text.split("-"); // ["2026", "12", "05"]
  return { day: date_parts[2], month: date_parts[1] };
}

// Move a month forward or back: addMonths("2026-12", 1) -> "2027-01"
export function addMonths(month, months_to_add) {
  const [year, month_number] = month.split("-").map(Number);
  return getMonthKey(new Date(year, month_number - 1 + months_to_add, 1));
}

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

// ---------- Payments ----------

// The payment of one subservice in one month, or undefined if not paid.
export function getPayment(app_data, service_id, subservice_id, month) {
  return app_data.payments.find(
    (payment) =>
      payment.serviceId === service_id &&
      payment.subserviceId === subservice_id &&
      payment.month === month,
  );
}

// All payments of one subservice, oldest first.
function getSubservicePayments(app_data, service, subservice) {
  return app_data.payments
    .filter(
      (payment) =>
        payment.serviceId === service.id &&
        payment.subserviceId === subservice.id,
    )
    .sort((first_payment, second_payment) =>
      first_payment.month.localeCompare(second_payment.month),
    );
}

// What we expect to pay for a subservice: the last amount paid,
// or the usual amount if it was never paid.
export function getExpectedAmount(app_data, service, subservice) {
  const subservice_payments = getSubservicePayments(
    app_data,
    service,
    subservice,
  );
  return subservice_payments.length
    ? subservice_payments[subservice_payments.length - 1].amount
    : subservice.amount;
}

// For a payment that was not made: has its due day passed?
// (past months count as late too)
export function isOverdue(subservice, month) {
  const current_month = getMonthKey();
  if (month < current_month) return true;
  if (month > current_month) return false;
  return new Date().getDate() > subservice.dueDay;
}

// ---------- Services and subservices ----------

// Sum of the usual amounts of all subservices of a service.
export function getServiceAmount(service) {
  return service.subservices.reduce(
    (total, subservice) => total + subservice.amount,
    0,
  );
}

// Subservices of a service ordered by the day they are paid.
// [...list] makes a copy first, because sort() changes the list it is used on.
export function getSortedSubservices(service) {
  return [...service.subservices].sort(
    (first_subservice, second_subservice) =>
      first_subservice.dueDay - second_subservice.dueDay,
  );
}

// The earliest day a service pays something.
function getFirstDueDay(service) {
  return Math.min(
    ...service.subservices.map((subservice) => subservice.dueDay),
  );
}

// Services ordered by the first day they are paid.
export function sortByDueDay(services) {
  return [...services].sort(
    (first_service, second_service) =>
      getFirstDueDay(first_service) - getFirstDueDay(second_service),
  );
}

// ---------- Shared services (people who pay you back) ----------

// The money one person gave back for a service in a month, or undefined.
export function getReceipt(app_data, service_id, member_id, month) {
  return app_data.receipts.find(
    (receipt) =>
      receipt.serviceId === service_id &&
      receipt.memberId === member_id &&
      receipt.month === month,
  );
}

// The people of a service that already existed in that month
// (someone added in January does not owe December).
function getActiveMembers(service, month) {
  return service.members.filter((member) => member.sinceMonth <= month);
}

// ---------- "This month" screen ----------

// Every service with its subservices and their payment (if any) in a month,
// and the people who pay you back, ordered by due day.
// Returns {
//   rows: [{ service, parts: [{ subservice, payment, amount }], amount, paidCount,
//            members: [{ member, receipt, amount }], shares, received, realCost }],
//   paid, expected, shares, received
// }
// amount = what was paid, or the expected amount if not paid yet.
// shares = what the people should give you back; received = what they already gave.
// realCost = what the service really costs you: amount - shares.
export function getMonthStatus(app_data, month) {
  const rows = sortByDueDay(app_data.services).map((service) => {
    const parts = getSortedSubservices(service).map((subservice) => {
      const payment = getPayment(app_data, service.id, subservice.id, month);
      return {
        subservice,
        payment,
        amount: payment
          ? payment.amount
          : getExpectedAmount(app_data, service, subservice),
      };
    });
    const members = getActiveMembers(service, month).map((member) => {
      const receipt = getReceipt(app_data, service.id, member.id, month);
      return {
        member,
        receipt,
        amount: receipt ? receipt.amount : member.share,
      };
    });
    const amount = sumAmounts(parts);
    const shares = sumAmounts(members);
    return {
      service,
      parts,
      amount,
      paidCount: parts.filter((part) => part.payment).length,
      members,
      shares,
      received: sumAmounts(members.filter((member_row) => member_row.receipt)),
      realCost: amount - shares,
    };
  });

  const all_parts = rows.flatMap((row) => row.parts);
  return {
    rows,
    paid: sumAmounts(all_parts.filter((part) => part.payment)),
    expected: sumAmounts(all_parts),
    shares: rows.reduce((total, row) => total + row.shares, 0),
    received: rows.reduce((total, row) => total + row.received, 0),
  };
}

// Sum of the "amount" of every item in a list.
function sumAmounts(list) {
  return list.reduce((total, item) => total + item.amount, 0);
}

// ---------- "Next month" screen ----------

// Expected amounts for next month.
// is_changed = true when the last payment was different from the one before
// (so the screen can show "price changed").
// shares = what the people of a shared service will give you back.
// Returns {
//   rows: [{ service, parts: [{ subservice, amount, is_changed }], amount, shares }],
//   total, shares
// }
export function getNextMonthEstimate(app_data) {
  const rows = sortByDueDay(app_data.services).map((service) => {
    const parts = getSortedSubservices(service).map((subservice) => {
      // The last two payments (there may be only one, or none)
      const [last_payment, previous_payment] = getSubservicePayments(
        app_data,
        service,
        subservice,
      ).reverse();
      return {
        subservice,
        amount: getExpectedAmount(app_data, service, subservice),
        is_changed: Boolean(
          last_payment &&
          previous_payment &&
          last_payment.amount !== previous_payment.amount,
        ),
      };
    });
    return {
      service,
      parts,
      amount: sumAmounts(parts),
      shares: service.members.reduce(
        (total, member) => total + member.share,
        0,
      ),
    };
  });
  return {
    rows,
    total: sumAmounts(rows),
    shares: rows.reduce((total, row) => total + row.shares, 0),
  };
}

// ---------- "History" screen ----------

// Total of every month that has payments, newest first.
// Returns [{ month: "2026-12", total: 698.99 }, ...]
export function getHistory(app_data) {
  // A Set keeps each month only once
  const months = [
    ...new Set(app_data.payments.map((payment) => payment.month)),
  ];
  return months
    .sort()
    .reverse()
    .map((month) => ({
      month,
      total: sumAmounts(
        app_data.payments.filter((payment) => payment.month === month),
      ),
    }));
}

// All payments of one month, with their names, ordered by payment date.
// name: the current service name, or the name saved in the payment
// if the service was deleted ("" if the payment is too old to have one).
// subserviceName: the same for the subservice ("" for a service with one payment).
// Returns [{ name, subserviceName, amount, paidAt }]
export function getMonthPayments(app_data, month) {
  return app_data.payments
    .filter((payment) => payment.month === month)
    .sort((first_payment, second_payment) =>
      first_payment.paidAt.localeCompare(second_payment.paidAt),
    )
    .map((payment) => {
      const service = app_data.services.find(
        (current_service) => current_service.id === payment.serviceId,
      );
      const subservice = service?.subservices.find(
        (current_subservice) => current_subservice.id === payment.subserviceId,
      );
      return {
        name: service ? service.name : payment.serviceName,
        subserviceName: subservice ? subservice.name : payment.subserviceName,
        amount: payment.amount,
        paidAt: payment.paidAt,
      };
    });
}

// Who paid you back (and who still owes you) in one month.
// Someone owes you when you paid that service in that month
// but they did not give you their share.
// Returns [{ name, memberName, amount, receivedAt }]  (receivedAt is null when they owe it)
export function getMonthReceipts(app_data, month) {
  const received_rows = app_data.receipts
    .filter((receipt) => receipt.month === month)
    .map((receipt) => {
      const service = app_data.services.find(
        (current_service) => current_service.id === receipt.serviceId,
      );
      const member = service?.members.find(
        (current_member) => current_member.id === receipt.memberId,
      );
      return {
        name: service ? service.name : receipt.serviceName,
        memberName: member ? member.name : receipt.memberName,
        amount: receipt.amount,
        receivedAt: receipt.receivedAt,
      };
    });

  const paid_services = app_data.services.filter((service) =>
    app_data.payments.some(
      (payment) => payment.serviceId === service.id && payment.month === month,
    ),
  );
  const owed_rows = paid_services.flatMap((service) =>
    getActiveMembers(service, month)
      .filter((member) => !getReceipt(app_data, service.id, member.id, month))
      .map((member) => ({
        name: service.name,
        memberName: member.name,
        amount: member.share,
        receivedAt: null,
      })),
  );

  return [...received_rows, ...owed_rows];
}

// ---------- Money format ----------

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
