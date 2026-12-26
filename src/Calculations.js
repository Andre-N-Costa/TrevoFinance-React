// Calculations.js: only does math on the data. It never saves and never draws.
// The screens call these functions with app_data and show the result.
// Finding, filtering and sorting the data is in DataSearch.js.

import {
  getActiveMembers,
  getMonthServices,
  getMonthSubservices,
  getPayment,
  getReceipt,
  getSubservicePayments,
  sortByDueDay,
} from "./DataSearch.js";
import { getMonthKey } from "./Dates.js";

// ---------- Amounts ----------

// Sum of the "amount" of every item in a list.
function sumAmounts(list) {
  return list.reduce((total, item) => total + item.amount, 0);
}

// Sum of the usual amounts of all subservices of a service.
export function getServiceAmount(service) {
  return service.subservices.reduce(
    (total, subservice) => total + subservice.amount,
    0,
  );
}

// What a service costs per month, on average over a year:
// 120 € paid only in March and September -> 240 € a year -> 20 € per month
export function getAverageMonthAmount(service) {
  const months_per_year = service.dueMonths.length || 12; // [] = every month
  return (getServiceAmount(service) * months_per_year) / 12;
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

// ---------- Late payments ----------

// For a payment that was not made: has its due day passed?
// (past months count as late too)
export function isOverdue(subservice, month) {
  const current_month = getMonthKey();
  if (month < current_month) return true;
  if (month > current_month) return false;
  return new Date().getDate() > subservice.dueDay;
}

// ---------- "This month" screen ----------

// Every service of a month, with its subservices, their payment (if any)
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
  const month_services = getMonthServices(app_data, month);
  const rows = sortByDueDay(month_services).map((service) => {
    const month_subservices = getMonthSubservices(app_data, service, month);
    const parts = month_subservices.map((subservice) => {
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
