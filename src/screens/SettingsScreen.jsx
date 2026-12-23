// SettingsScreen.jsx: the "Settings" screen.
// Theme, colour and language, plus the backup and delete data cards.

import { useRef, useState } from "react";
import Icon from "../components/Icon.jsx";
import { exportBackupFile, readBackupFile } from "../Backup.js";
import { accent_colors, languages, themes } from "../Settings.js";
import { createEmptyData } from "../Storage.js";
import { getText } from "../TextProperties.js";
import { app_version } from "../Version.js";

export default function SettingsScreen({
  app_data,
  setAppData,
  settings,
  changeSetting,
}) {
  return (
    <>
      <div className="card settings">
        <h2>{getText("settings.appearance_title")}</h2>
        <p className="muted">{getText("settings.theme_label")}</p>
        <OptionButtons
          options={themes}
          chosen_option={settings.theme}
          text_key_start="settings.theme_"
          onChoose={(theme) => changeSetting("theme", theme)}
        />
        <p className="muted">{getText("settings.color_label")}</p>
        <div className="color_choices">
          {Object.keys(accent_colors).map((color_name) => (
            <ColorButton
              key={color_name}
              color_name={color_name}
              is_active={color_name === settings.accentColor}
              onTap={() => changeSetting("accentColor", color_name)}
            />
          ))}
        </div>
      </div>

      <div className="card settings">
        <h2>{getText("settings.language_title")}</h2>
        {/* Each language is written in its own language, so you always find yours */}
        <OptionButtons
          options={languages}
          chosen_option={settings.language}
          text_key_start="settings.language_"
          onChoose={(language) => changeSetting("language", language)}
        />
      </div>

      <BackupCard app_data={app_data} setAppData={setAppData} />
      <DeleteDataCard setAppData={setAppData} />
      <p className="muted app_version">
        {getText("app.name")} · {getText("settings.version", app_version)}
      </p>
    </>
  );
}

// A row of buttons where only one can be chosen.
// The text of each one is text_key_start + option: "settings.theme_" + "dark".
function OptionButtons({ options, chosen_option, text_key_start, onChoose }) {
  return (
    <div className="segmented">
      {options.map((option) => (
        <button
          key={option}
          className={option === chosen_option ? "active" : ""}
          type="button"
          aria-pressed={option === chosen_option}
          onClick={() => onChoose(option)}
        >
          {getText(text_key_start + option)}
        </button>
      ))}
    </div>
  );
}

// One round colour. The tick shows the chosen one.
function ColorButton({ color_name, is_active, onTap }) {
  return (
    <button
      className={is_active ? "color_choice active" : "color_choice"}
      type="button"
      style={{ background: accent_colors[color_name] }}
      aria-label={getText(`settings.color_${color_name}`)}
      aria-pressed={is_active}
      onClick={onTap}
    >
      {is_active && "✓"}
    </button>
  );
}

// Export and import buttons.
// message_key = the text to show below the buttons ("" = nothing).
function BackupCard({ app_data, setAppData }) {
  const [message_key, setMessageKey] = useState("");
  const file_input_ref = useRef(null); // the hidden file picker

  async function onExport() {
    setMessageKey("");
    try {
      await exportBackupFile(app_data);
    } catch (export_error) {
      setMessageKey("backup.export_error");
    }
  }

  // Runs when a file is chosen
  async function onFileChosen(change_event) {
    const file_input = change_event.target;
    const chosen_file = file_input.files[0];
    if (!chosen_file) return;
    setMessageKey("");
    try {
      const backup_data = await readBackupFile(chosen_file);
      if (confirm(getText("backup.import_confirm"))) {
        setAppData(backup_data);
        setMessageKey("backup.import_done");
      }
    } catch (import_error) {
      setMessageKey("backup.invalid_file");
    }
    file_input.value = ""; // so the same file can be chosen again
  }

  return (
    <div className="card backup">
      <h2>
        <Icon name="folder" /> {getText("backup.title")}
      </h2>
      <p className="muted">{getText("backup.explanation")}</p>
      <button className="secondary" type="button" onClick={onExport}>
        {getText("backup.export")}
      </button>
      {/* "Import" opens the hidden file picker */}
      <button
        className="secondary"
        type="button"
        onClick={() => file_input_ref.current.click()}
      >
        {getText("backup.import")}
      </button>
      <input
        ref={file_input_ref}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={onFileChosen}
      />
      {message_key && <p role="status">{getText(message_key)}</p>}
    </div>
  );
}

// "Delete all data" button, in red because it cannot be undone.
function DeleteDataCard({ setAppData }) {
  const [is_done, setIsDone] = useState(false);

  function onDelete() {
    if (!confirm(getText("delete_data.confirm"))) return;
    setAppData(createEmptyData());
    setIsDone(true);
  }

  return (
    <div className="card delete_data">
      <h2>{getText("delete_data.title")}</h2>
      <p className="muted">{getText("delete_data.explanation")}</p>
      <button className="danger" type="button" onClick={onDelete}>
        {getText("delete_data.button")}
      </button>
      {is_done && <p role="status">{getText("delete_data.done")}</p>}
    </div>
  );
}
