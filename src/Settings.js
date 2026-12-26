// Settings.js: the app settings (theme, colour and language).
// They are kept in localStorage, apart from the services and payments,
// so "Delete data" and "Import data" never change them.
//
//   { theme: "auto" | "light" | "dark", accentColor: "blue", language: "pt" }

import { getText, setTextLanguage } from "./TextProperties.js";

const settings_key = "trevofinance-react-settings";

const default_settings = { theme: "light", accentColor: "pink", language: "pt" };

// The colours you can choose. The name is also the text key
// (settings.color_<name>) and the value is the colour itself.
export const accent_colors = {
  // blue: "#0a84ff",
  // green: "#34c759",
  // purple: "#5e5ce6",
  // orange: "#ff9f0a",
  pink: "#ff6666",
  // teal: "#30b0c7",
};

export const themes = ["auto", "light", "dark"];
export const languages = ["pt", "en"];

// Reads the saved settings. Anything never saved uses its default.
export function loadSettings() {
  const saved_text = localStorage.getItem(settings_key);
  const saved_settings = saved_text ? JSON.parse(saved_text) : {};
  return { ...default_settings, ...saved_settings };
}

export function saveSettings(settings) {
  localStorage.setItem(settings_key, JSON.stringify(settings));
}

// Puts the settings to work:
//   <html data-theme="dark">  -> Styles.css picks the dark colours
//   --accent                  -> every blue thing in Styles.css uses it
//   theme-color (index.html)  -> the browser bar gets the same colour
//   language                  -> getText() returns the texts in that language
export function applySettings(settings) {
  const page_element = document.documentElement; // the <html> element
  page_element.dataset.theme = settings.theme;
  const accent_color = accent_colors[settings.accentColor];
  page_element.style.setProperty("--accent", accent_color);
  document.querySelector('meta[name="theme-color"]').content = accent_color;
  setTextLanguage(settings.language);
  page_element.lang = getText("common.locale");
}
