// DataSearch.js: finds, filters and sorts the data. It never changes it.
// Totals and other math are in Calculations.js; changes are in DataChanges.js.

// ---------- Services ----------

// The services you did not delete (a deleted one stays saved, with isActive false).
export function getActiveServices(app_data) {
  return app_data.services.filter((service) => service.isActive);
}

// Do we expect to pay this service in that month ("2026-03")?
function isExpectedInMonth(service, month) {
  const month_number = Number(month.split("-")[1]);
  const is_due =
    service.dueMonths.length === 0 || service.dueMonths.includes(month_number);
  return service.isActive && is_due;
}

// The services to show in a month: the expected ones, and any other
// (deleted, or moved to other months) that was paid or received in it.
export function getMonthServices(app_data, month) {
  return app_data.services.filter((service) => {
    const isOfThisMonth = (record) =>
      record.serviceId === service.id && record.month === month;
    return (
      isExpectedInMonth(service, month) ||
      app_data.payments.some(isOfThisMonth) ||
      app_data.receipts.some(isOfThisMonth)
    );
  });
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

// ---------- Subservices ----------

// Subservices of a service ordered by the day they are paid.
// [...list] makes a copy first, because sort() changes the list it is used on.
export function getSortedSubservices(service) {
  return [...service.subservices].sort(
    (first_subservice, second_subservice) =>
      first_subservice.dueDay - second_subservice.dueDay,
  );
}

// The subservices to show in a month: all of them, or only the paid ones
// when the service is no longer expected in that month.
export function getMonthSubservices(app_data, service, month) {
  const subservices = getSortedSubservices(service);
  if (isExpectedInMonth(service, month)) return subservices;
  const paid_subservices = subservices.filter((subservice) =>
    getPayment(app_data, service.id, subservice.id, month),
  );
  // Nothing paid, only received: show them all
  return paid_subservices.length ? paid_subservices : subservices;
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
export function getSubservicePayments(app_data, service, subservice) {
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

// All payments of one month, with their names, ordered by payment date.
// name: the current service name, or the name saved in the payment
// if the service is not saved any more ("" if the payment is too old to have one).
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

// ---------- Shared services (people who pay you back) ----------

// The people of a service that already existed in that month
// (someone added in January does not owe December).
export function getActiveMembers(service, month) {
  return service.members.filter((member) => member.sinceMonth <= month);
}

// The money one person gave back for a service in a month, or undefined.
export function getReceipt(app_data, service_id, member_id, month) {
  return app_data.receipts.find(
    (receipt) =>
      receipt.serviceId === service_id &&
      receipt.memberId === member_id &&
      receipt.month === month,
  );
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
