// TextProperties.js: every text shown in the app comes from
// src/texts/Text_pt.properties (or Text_en.properties).
//
//   getText("tab.month")              -> "This month"
//   getText("month.pay_title", "Electricity") -> "Mark as paid: Electricity"

// "?raw" makes Vite give us the file as plain text
import text_pt_file from "./texts/Text_pt.properties?raw";
import text_en_file from "./texts/Text_en.properties?raw";

// Turns "key=text" lines into { key: "text" }. Skips comments (#) and empty lines.
function readProperties(file_text) {
  const texts = {};
  for (const line of file_text.split("\n")) {
    const clean_line = line.trim();
    if (clean_line === "" || clean_line.startsWith("#")) continue;
    const equals_position = clean_line.indexOf("=");
    const key = clean_line.slice(0, equals_position).trim();
    const text = clean_line.slice(equals_position + 1).trim();
    texts[key] = text;
  }
  return texts;
}

const texts_by_language = {
  pt: readProperties(text_pt_file),
  en: readProperties(text_en_file),
};

// The language in use. Settings.js changes it with setTextLanguage.
let current_language = "pt";

export function setTextLanguage(language) {
  current_language = language;
}

// Returns the text of key, with {0}, {1}... replaced by values.
// If the key is missing, shows the key itself so it is easy to spot.
export function getText(key, ...values) {
  let text = texts_by_language[current_language][key] ?? key;
  values.forEach((value, value_index) => {
    text = text.replaceAll(`{${value_index}}`, value);
  });
  return text;
}
