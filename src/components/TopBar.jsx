// TopBar.jsx: the coloured bar at the top of the app, always in place.
// It has one row per tab, all in the same spot: a title (the tab's name, or
// its own "title"), and a button on each side (optional).
// Only the row of the active tab is visible:
//
//   ‹     December 2026     ›
//
// When the active tab changes, one row fades out and the other fades in.
// Styles.css does it (.top_bar), with the class of each row:
//   "before" = its tab is to the left of the active one: hidden, a bit to the left
//   "active" = visible
//   "after"  = its tab is to the right: hidden, a bit to the right

import { getText } from "../TextProperties.js";

export default function TopBar({ tabs, active_tab_index }) {
  function getRowClass(tab_index) {
    if (tab_index < active_tab_index) return "before";
    if (tab_index > active_tab_index) return "after";
    return "active";
  }

  return (
    <header className="top_bar">
      {tabs.map((tab, tab_index) => {
        const title = tab.title ?? getText(tab.title_key);
        return (
          <div className={getRowClass(tab_index)} key={tab.title_key}>
            {tab.button_before}
            {/* A new key when the title changes (another month): it fades in too */}
            <h1 key={title}>{title}</h1>
            {tab.button_after}
          </div>
        );
      })}
    </header>
  );
}
