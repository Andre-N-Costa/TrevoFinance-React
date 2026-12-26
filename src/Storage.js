// Storage.js: the ONLY file that reads or writes your data.
// Everything is kept in the browser storage (localStorage), as one JSON object:
//
// {
//   services: [{ id, name, isDirectDebit,
//                isActive: true,     (false = you deleted it)
//                dueMonths: [3, 9],  (March and September; [] = every month)
//                subservices: [{ id, name, amount, dueDay }],
//                members: [{ id, name, share, sinceMonth: "2026-12" }] }],
//   payments: [{ serviceId, subserviceId, serviceName, subserviceName,
//                month: "2026-12", amount, paidAt: "2026-12-05" }],
//   receipts: [{ serviceId, memberId, serviceName, memberName,
//                month: "2026-12", amount, receivedAt: "2026-12-06" }]
// }
//
// Same shape as the original TrevoFinance, so a backup from it can be imported.
// The key is different ("trevofinance-react-data"), so this experiment never
// touches the data of the real app, even on the same website.

const storage_key = "trevofinance-react-data";

// Data of a new, empty app.
export function createEmptyData() {
  return { services: [], payments: [], receipts: [] };
}

// Read the saved data, or start empty the first time.
export function loadData() {
  const saved_text = localStorage.getItem(storage_key);
  if (!saved_text) return createEmptyData();
  const data = JSON.parse(saved_text);
  convertOldData(data);
  return data;
}

// Write the whole data object to the browser storage.
export function saveData(data) {
  localStorage.setItem(storage_key, JSON.stringify(data));
}

// ---------- Old data ----------

// Copied from the original app, so old backups still work.
// Before subservices, a service was { id, name, amount, dueDay, isDirectDebit }
// and a payment had no subserviceId. This turns the old service into a service
// with ONE subservice ("<service id>-1") and links its old payments to it.
// Data from before shared services gets empty members and receipts lists.
export function convertOldData(data) {
  if (!Array.isArray(data.receipts)) data.receipts = [];

  data.services.forEach((service) => {
    if (!Array.isArray(service.members)) service.members = [];
    if (!Array.isArray(service.dueMonths)) service.dueMonths = []; // every month
    if (service.isActive === undefined) service.isActive = true;
    if (Array.isArray(service.subservices)) return;
    service.subservices = [
      {
        id: `${service.id}-1`,
        name: "",
        amount: Number(service.amount),
        dueDay: Number(service.dueDay),
      },
    ];
    delete service.amount;
    delete service.dueDay;
  });

  data.payments.forEach((payment) => {
    if (!payment.subserviceId) payment.subserviceId = `${payment.serviceId}-1`;
  });
}
