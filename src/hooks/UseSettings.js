// UseSettings.js: keeps the settings (theme, colour, language) in React state.
//
//   const [settings, changeSetting] = useSettings();
//   changeSetting("theme", "dark")  -> applied + saved + screens redraw

import { useState } from "react";
import { applySettings, loadSettings, saveSettings } from "../Settings.js";

export default function useSettings() {
  const [settings, setSettings] = useState(loadSettings);

  function changeSetting(setting_name, setting_value) {
    // [setting_name] = use the value of the variable as the name of the field
    const new_settings = { ...settings, [setting_name]: setting_value };
    applySettings(new_settings); // before the redraw: getText needs the language
    saveSettings(new_settings);
    setSettings(new_settings);
  }

  return [settings, changeSetting];
}
