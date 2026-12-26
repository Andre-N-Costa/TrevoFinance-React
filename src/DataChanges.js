// DataChanges.js: every way the data can change.
//
// Each function receives the current app_data and RETURNS A NEW ONE.
// It never changes the old one, because React only redraws (and saves)
// when it gets a new object:
//
//   setAppData(addService(app_data, new_service));
//
// { ...service, name: "Electricity" } = a copy of service, with another name.

import { getMonthKey, getTodayText } from "./Dates.js";

// A unique id, e.g. "s1734360000000-0" for a service.
// extra_number keeps ids different when several are made at the same moment.
function createId(prefix, extra_number = 0) {
  return `${prefix}${Date.now()}-${extra_number}`;
}

// ---------- Services ----------

// What the form gives us (form_service):
// {
//   name, isDirectDebit, dueMonths,
//   subservices: [{ id, name, amount, dueDay }],
//   members: [{ id, name, share }]
// }
// id is null for a subservice or person that is new (they get one here).

function buildSubservices(form_subservices) {
  return form_subservices.map((subservice, subservice_index) => ({
    id: subservice.id || createId("p", subservice_index),
    name: subservice.name,
    amount: subservice.amount,
    dueDay: subservice.dueDay,
  }));
}

// A new person gets this month as sinceMonth; the others keep theirs.
function buildMembers(form_members, old_members) {
  return form_members.map((member, member_index) => {
    const old_member = old_members.find(
      (current_member) => current_member.id === member.id,
    );
    return {
      id: member.id || createId("m", member_index),
      name: member.name,
      share: member.share,
      sinceMonth: old_member ? old_member.sinceMonth : getMonthKey(),
    };
  });
}

export function addService(app_data, form_service) {
  const new_service = {
    id: createId("s"),
    name: form_service.name,
    isDirectDebit: form_service.isDirectDebit,
    dueMonths: form_service.dueMonths,
    subservices: buildSubservices(form_service.subservices),
    members: buildMembers(form_service.members, []),
  };
  return { ...app_data, services: [...app_data.services, new_service] };
}

export function updateService(app_data, service_id, form_service) {
  const old_service = app_data.services.find(
    (service) => service.id === service_id,
  );
  if (!old_service) return app_data;

  const updated_service = {
    ...old_service,
    name: form_service.name,
    isDirectDebit: form_service.isDirectDebit,
    dueMonths: form_service.dueMonths,
    subservices: buildSubservices(form_service.subservices),
    members: buildMembers(form_service.members, old_service.members),
  };

  // Subservices removed in the form: keep their names in their old payments,
  // so History still shows them.
  const removed_subservices = old_service.subservices.filter(
    (old_subservice) =>
      !updated_service.subservices.some(
        (subservice) => subservice.id === old_subservice.id,
      ),
  );

  return {
    ...app_data,
    services: app_data.services.map((service) =>
      service.id === service_id ? updated_service : service,
    ),
    payments: keepNamesInPayments(
      app_data.payments,
      old_service,
      removed_subservices,
    ),
  };
}

// Removes the service. Its old payments and receipts stay, with a copy
// of its names, so History is not changed.
export function deleteService(app_data, service_id) {
  const old_service = app_data.services.find(
    (service) => service.id === service_id,
  );
  if (!old_service) return app_data;

  return {
    ...app_data,
    services: app_data.services.filter((service) => service.id !== service_id),
    payments: keepNamesInPayments(
      app_data.payments,
      old_service,
      old_service.subservices,
    ),
    receipts: app_data.receipts.map((receipt) =>
      receipt.serviceId === service_id
        ? { ...receipt, serviceName: old_service.name }
        : receipt,
    ),
  };
}

// Returns the payments, with the service and subservice names copied into
// the ones that belong to these subservices.
function keepNamesInPayments(payments, service, subservices) {
  return payments.map((payment) => {
    if (payment.serviceId !== service.id) return payment;
    const subservice = subservices.find(
      (current_subservice) => current_subservice.id === payment.subserviceId,
    );
    if (!subservice) return payment;
    return {
      ...payment,
      serviceName: service.name,
      subserviceName: subservice.name,
    };
  });
}

// ---------- Payments ----------

// True when a payment belongs to that subservice and that month.
function isPaymentOf(payment, service_id, subservice_id, month) {
  return (
    payment.serviceId === service_id &&
    payment.subserviceId === subservice_id &&
    payment.month === month
  );
}

// Mark a subservice as paid in a month ("2026-12"), with the amount you paid.
// If it was already paid that month, only the amount is changed
// and the original payment date is kept.
export function markPaid(app_data, service_id, subservice_id, month, amount) {
  const is_already_paid = app_data.payments.some((payment) =>
    isPaymentOf(payment, service_id, subservice_id, month),
  );
  if (is_already_paid) {
    return {
      ...app_data,
      payments: app_data.payments.map((payment) =>
        isPaymentOf(payment, service_id, subservice_id, month)
          ? { ...payment, amount }
          : payment,
      ),
    };
  }

  const service = app_data.services.find(
    (current_service) => current_service.id === service_id,
  );
  const subservice = service.subservices.find(
    (current_subservice) => current_subservice.id === subservice_id,
  );
  const new_payment = {
    serviceId: service_id,
    subserviceId: subservice_id,
    serviceName: service.name,
    subserviceName: subservice.name,
    month,
    amount,
    paidAt: getTodayText(),
  };
  return { ...app_data, payments: [...app_data.payments, new_payment] };
}

// Undo a payment (if you tapped by mistake).
export function unmarkPaid(app_data, service_id, subservice_id, month) {
  return {
    ...app_data,
    payments: app_data.payments.filter(
      (payment) => !isPaymentOf(payment, service_id, subservice_id, month),
    ),
  };
}

// ---------- Receipts (money people give you back) ----------

// Mark that a person paid you back their share in a month ("2026-12").
export function markReceived(app_data, service_id, member_id, month, amount) {
  const service = app_data.services.find(
    (current_service) => current_service.id === service_id,
  );
  const member = service.members.find(
    (current_member) => current_member.id === member_id,
  );
  const new_receipt = {
    serviceId: service_id,
    memberId: member_id,
    serviceName: service.name,
    memberName: member.name,
    month,
    amount,
    receivedAt: getTodayText(),
  };
  // Without the old one first, so there is never more than one per month
  const clean_data = unmarkReceived(app_data, service_id, member_id, month);
  return { ...clean_data, receipts: [...clean_data.receipts, new_receipt] };
}

// Undo it (if you tapped by mistake).
export function unmarkReceived(app_data, service_id, member_id, month) {
  return {
    ...app_data,
    receipts: app_data.receipts.filter(
      (receipt) =>
        !(
          receipt.serviceId === service_id &&
          receipt.memberId === member_id &&
          receipt.month === month
        ),
    ),
  };
}
