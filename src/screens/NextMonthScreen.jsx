// NextMonthScreen.jsx: the "Next month" screen.
// Shows what you are expected to pay next month: for each service,
// the last amount you paid (or its usual amount if never paid).
// It only shows data, so it has no state of its own.

import TextWithAmount from "../components/TextWithAmount.jsx";
import {
  addMonths,
  formatMoney,
  getMonthName,
  getMonthOfDate,
  getNextMonthEstimate,
} from "../Calculations.js";
import { getText } from "../TextProperties.js";

export default function NextMonthScreen({ app_data, today_text }) {
  const next_month = addMonths(getMonthOfDate(today_text), 1);
  const estimate = getNextMonthEstimate(app_data);

  return (
    <>
      <div className="card">
        <strong>{getText("next.header", getMonthName(next_month))}</strong>
        <div className="summary">
          <TextWithAmount text_key="next.total" amount={estimate.total} />
        </div>
        {/* What you really pay, only when someone pays you back */}
        {estimate.shares > 0 && (
          <div className="summary shared_summary">
            <TextWithAmount
              text_key="next.real_total"
              amount={estimate.total - estimate.shares}
            />
          </div>
        )}
      </div>

      <div className="card list">
        {estimate.rows.length === 0 && (
          <p className="muted">{getText("next.empty")}</p>
        )}
        {estimate.rows.map((row) => (
          <ServiceRows key={row.service.id} row={row} />
        ))}
      </div>

      <p className="muted note">{getText("next.explanation")}</p>
    </>
  );
}

// The lines of one service:
//   normal service            -> one line
//   service with subservices  -> a title line with the total + one per payment
//   shared service            -> also a last line with what it really costs you
function ServiceRows({ row }) {
  const { service, parts } = row;
  return (
    <>
      {parts.length === 1 ? (
        <EstimateRow
          name={service.name}
          subtitle={getText("next.due_day", parts[0].subservice.dueDay)}
          amount={row.amount}
          is_changed={parts[0].is_changed}
        />
      ) : (
        <>
          <EstimateRow
            name={service.name}
            subtitle={getText("next.subservices_count", parts.length)}
            amount={row.amount}
            row_class="group_row"
          />
          {parts.map((part) => (
            <EstimateRow
              key={part.subservice.id}
              name={part.subservice.name}
              subtitle={getText("next.due_day", part.subservice.dueDay)}
              amount={part.amount}
              is_changed={part.is_changed}
              row_class="sub_row"
            />
          ))}
        </>
      )}
      {row.shares > 0 && (
        <EstimateRow
          name={getText("next.real_cost")}
          subtitle={getText("next.shares", formatMoney(row.shares))}
          amount={row.amount - row.shares}
          row_class="sub_row real_cost_row"
        />
      )}
    </>
  );
}

// One line: name and amount, then the day and the "price changed" badge.
// row_class: "" (normal), "group_row" (title) or "sub_row" (indented).
function EstimateRow({ name, subtitle, amount, is_changed, row_class = "" }) {
  return (
    <div className={`row ${row_class}`}>
      <span className="row_main">
        <span className="row_line">
          <span className="row_title">{name}</span>
          <span className="amount">{formatMoney(amount)}</span>
        </span>
        <span className="row_line row_subtitle">
          <span>{subtitle}</span>
          {is_changed && (
            <span className="badge">{getText("next.price_changed")}</span>
          )}
        </span>
      </span>
    </div>
  );
}
