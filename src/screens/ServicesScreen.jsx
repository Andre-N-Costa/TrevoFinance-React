// ServicesScreen.jsx: the "Services" screen.
// Shows the list of services and the form to add, edit or delete one.

import ServiceForm from "../components/ServiceForm.jsx";
import TotalsCard from "../components/TotalsCard.jsx";
import {
  formatMoney,
  getServiceAmount,
  getSortedSubservices,
  sortByDueDay,
} from "../Calculations.js";
import { addService, updateService, deleteService } from "../DataChanges.js";
import { getText } from "../TextProperties.js";

// editing_id: which service is open in the form (null, "new" or its id).
// The + of the top bar changes it too, so App.jsx keeps it.
export default function ServicesScreen({
  app_data,
  setAppData,
  editing_id,
  setEditingId,
  is_form_open,
}) {
  const services = sortByDueDay(app_data.services);
  const editing_service =
    services.find((service) => service.id === editing_id) || null;

  // The usual cost of all the services together
  const month_cost = services.reduce(
    (total, service) => total + getServiceAmount(service),
    0,
  );

  function closeForm() {
    setEditingId(null);
  }

  function onSave(form_service) {
    if (editing_id === "new") {
      setAppData(addService(app_data, form_service));
    } else {
      setAppData(updateService(app_data, editing_id, form_service));
    }
    closeForm();
  }

  function onDelete() {
    if (!confirm(getText("services.delete_confirm"))) return;
    setAppData(deleteService(app_data, editing_id));
    closeForm();
  }

  return (
    <>
      <TotalsCard
        totals={[
          {
            label: getText("services.month_cost_label"),
            value: formatMoney(month_cost),
          },
          { label: getText("services.count_label"), value: services.length },
        ]}
      />

      <div className="card list">
        {services.length === 0 && (
          <p className="muted">{getText("services.empty")}</p>
        )}
        {services.map((service) => (
          <ServiceRow
            key={service.id}
            service={service}
            onTap={() => setEditingId(service.id)}
          />
        ))}
      </div>

      {is_form_open && (
        // A different key makes React start a fresh form for each service
        <ServiceForm
          key={editing_id}
          service={editing_service}
          onSave={onSave}
          onCancel={closeForm}
          onDelete={onDelete}
        />
      )}
    </>
  );
}

// One service in the list, always with 2 lines:
//   name ............ amount
//   days ............ badges
function ServiceRow({ service, onTap }) {
  return (
    <button className="row" type="button" onClick={onTap}>
      <span className="row_main">
        <span className="row_line">
          <span className="row_title">{service.name}</span>
          <span className="amount">
            {formatMoney(getServiceAmount(service))}
          </span>
        </span>
        <span className="row_line row_subtitle">
          <span>{getDaysText(service)}</span>
          <span className="badges">
            {service.members.length > 0 && (
              <span className="badge shared">
                {getText("common.shared_short")}
              </span>
            )}
            {service.isDirectDebit && (
              <span className="badge direct_debit">
                {getText("common.direct_debit_short")}
              </span>
            )}
          </span>
        </span>
      </span>
    </button>
  );
}

// "day 5" for a normal service, "2 payments (days 5, 20)" with subservices.
function getDaysText(service) {
  const subservices = getSortedSubservices(service);
  if (subservices.length === 1) {
    return getText("services.due_day", subservices[0].dueDay);
  }
  const days_text = subservices
    .map((subservice) => subservice.dueDay)
    .join(", ");
  return getText("services.subservices_summary", subservices.length, days_text);
}
