// ServiceForm.jsx: the form to add, edit or delete one service.
//
// What you type is kept in the state of this form. The saved data only
// changes when you tap Save: the form then calls onSave(form_service).

import { useEffect, useRef, useState } from "react";
import AmountInput from "./AmountInput.jsx";
import MonthPicker from "./MonthPicker.jsx";
import { getSortedSubservices } from "../Calculations.js";
import { getText } from "../TextProperties.js";

// Every payment and person in the form needs a "key", so React knows which
// is which when one is removed. New ones have no id yet, so we count them.
let last_key_number = 0;
function createKey() {
  last_key_number += 1;
  return `new-${last_key_number}`;
}

// The fields of one payment (empty when there is no subservice yet).
// due_day stays as text while you type; it becomes a number on Save.
function buildSubserviceFields(subservice) {
  if (!subservice) {
    return { key: createKey(), id: null, name: "", cents: 0, due_day: "" };
  }
  return {
    key: subservice.id,
    id: subservice.id,
    name: subservice.name,
    cents: Math.round(subservice.amount * 100),
    due_day: String(subservice.dueDay),
  };
}

// The fields of one person who pays you back (empty for a new one).
function buildMemberFields(member) {
  if (!member) return { key: createKey(), id: null, name: "", cents: 0 };
  return {
    key: member.id,
    id: member.id,
    name: member.name,
    cents: Math.round(member.share * 100),
  };
}

// Returns a copy of the list where the item with that key has the changes:
// changeItem(members, "m1", { name: "Ana" })
function changeItem(list, key, changes) {
  return list.map((item) => (item.key === key ? { ...item, ...changes } : item));
}

function removeItem(list, key) {
  return list.filter((item) => item.key !== key);
}

// service: the one being edited, or null for a new one.
export default function ServiceForm({ service, onSave, onCancel, onDelete }) {
  const [name, setName] = useState(service ? service.name : "");
  const [is_direct_debit, setIsDirectDebit] = useState(
    service ? service.isDirectDebit : false,
  );
  const [subservices, setSubservices] = useState(() =>
    service
      ? getSortedSubservices(service).map(buildSubserviceFields)
      : [buildSubserviceFields(null)],
  );
  const [members, setMembers] = useState(() =>
    service ? service.members.map(buildMemberFields) : [],
  );
  const [due_months, setDueMonths] = useState(service ? service.dueMonths : []);
  const [error_text, setErrorText] = useState("");
  const form_ref = useRef(null);

  // When the form opens (only then: []), scroll until its top is visible:
  // it is below the list, and the "+" button is above it
  useEffect(() => {
    form_ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // With only one payment, the form looks like a normal service:
  // no box, title, description or remove button.
  const has_many_subservices = subservices.length > 1;

  // Returns the text of the first problem found, or "" when all is fine.
  function findError() {
    const is_invalid_subservice = subservices.some((subservice) => {
      const due_day = Number(subservice.due_day);
      return subservice.cents <= 0 || due_day < 1 || due_day > 31;
    });
    if (!name.trim() || is_invalid_subservice) {
      return getText("services.invalid");
    }
    if (
      has_many_subservices &&
      subservices.some((subservice) => !subservice.name.trim())
    ) {
      return getText("services.invalid_subservice_name");
    }
    if (members.some((member) => !member.name.trim() || member.cents <= 0)) {
      return getText("services.invalid_member");
    }
    return "";
  }

  function onSubmit(submit_event) {
    submit_event.preventDefault(); // stop the page from reloading
    const new_error_text = findError();
    setErrorText(new_error_text);
    if (new_error_text) return;

    onSave({
      name: name.trim(),
      isDirectDebit: is_direct_debit,
      dueMonths: due_months,
      subservices: subservices.map((subservice) => ({
        id: subservice.id,
        name: has_many_subservices ? subservice.name.trim() : "",
        amount: subservice.cents / 100,
        dueDay: Number(subservice.due_day),
      })),
      members: members.map((member) => ({
        id: member.id,
        name: member.name.trim(),
        share: member.cents / 100,
      })),
    });
  }

  return (
    <form className="card" ref={form_ref} onSubmit={onSubmit}>
      <h2>{getText(service ? "services.edit_title" : "services.new_title")}</h2>

      <label>
        {getText("services.name_label")}
        <input
          value={name}
          onChange={(change_event) => setName(change_event.target.value)}
          placeholder={getText("services.name_placeholder")}
          required
        />
      </label>

      <MonthPicker due_months={due_months} onDueMonthsChange={setDueMonths} />

      {/* One group of fields per payment */}
      {subservices.map((subservice, subservice_index) => (
        <SubserviceFields
          key={subservice.key}
          number={subservice_index + 1}
          subservice={subservice}
          has_many_subservices={has_many_subservices}
          onChange={(changes) =>
            setSubservices(changeItem(subservices, subservice.key, changes))
          }
          onRemove={() =>
            setSubservices(removeItem(subservices, subservice.key))
          }
        />
      ))}
      <button
        className="secondary"
        type="button"
        onClick={() =>
          setSubservices([...subservices, buildSubserviceFields(null)])
        }
      >
        {getText("services.add_subservice")}
      </button>

      {/* One group of fields per person who pays you back */}
      {members.map((member, member_index) => (
        <MemberFields
          key={member.key}
          number={member_index + 1}
          member={member}
          onChange={(changes) =>
            setMembers(changeItem(members, member.key, changes))
          }
          onRemove={() => setMembers(removeItem(members, member.key))}
        />
      ))}
      <button
        className="secondary"
        type="button"
        onClick={() => setMembers([...members, buildMemberFields(null)])}
      >
        {getText("services.add_member")}
      </button>

      <label className="switch-row">
        <span>{getText("services.direct_debit_label")}</span>
        <input
          type="checkbox"
          checked={is_direct_debit}
          onChange={(change_event) =>
            setIsDirectDebit(change_event.target.checked)
          }
        />
      </label>

      {error_text && (
        <p className="form_error" role="alert">
          {error_text}
        </p>
      )}

      <button className="primary" type="submit">
        {getText("common.save")}
      </button>
      <button className="secondary" type="button" onClick={onCancel}>
        {getText("common.cancel")}
      </button>
      {service && (
        <button className="danger" type="button" onClick={onDelete}>
          {getText("services.delete")}
        </button>
      )}
    </form>
  );
}

// The fields of one payment. onChange receives only what changed,
// e.g. onChange({ due_day: "5" }).
function SubserviceFields({
  number,
  subservice,
  has_many_subservices,
  onChange,
  onRemove,
}) {
  return (
    <fieldset className={has_many_subservices ? "form_box" : "form_plain"}>
      {has_many_subservices && (
        <>
          <div className="form_box_header">
            <span>
              {getText("services.subservice_title")} {number}
            </span>
            <button className="remove_button" type="button" onClick={onRemove}>
              {getText("services.remove_subservice")}
            </button>
          </div>
          <label>
            {getText("services.subservice_name_label")}
            <input
              value={subservice.name}
              onChange={(change_event) =>
                onChange({ name: change_event.target.value })
              }
              placeholder={getText("services.subservice_name_placeholder")}
            />
          </label>
        </>
      )}
      <label>
        {getText("services.amount_label")}
        <AmountInput
          cents={subservice.cents}
          onCentsChange={(cents) => onChange({ cents })}
        />
      </label>
      <label>
        {getText("services.day_label")}
        <input
          type="number"
          inputMode="numeric"
          min="1"
          max="31"
          value={subservice.due_day}
          onChange={(change_event) =>
            onChange({ due_day: change_event.target.value })
          }
          placeholder={getText("services.day_placeholder")}
          required
        />
      </label>
    </fieldset>
  );
}

// The fields of one person who pays you back part of the service.
function MemberFields({ number, member, onChange, onRemove }) {
  return (
    <fieldset className="form_box">
      <div className="form_box_header">
        <span>
          {getText("services.member_title")} {number}
        </span>
        <button className="remove_button" type="button" onClick={onRemove}>
          {getText("services.remove_member")}
        </button>
      </div>
      <label>
        {getText("services.member_name_label")}
        <input
          value={member.name}
          onChange={(change_event) =>
            onChange({ name: change_event.target.value })
          }
          placeholder={getText("services.member_name_placeholder")}
          autoFocus={member.id === null} // a new person: start typing the name
        />
      </label>
      <label>
        {getText("services.member_share_label")}
        <AmountInput
          cents={member.cents}
          onCentsChange={(cents) => onChange({ cents })}
        />
      </label>
    </fieldset>
  );
}
