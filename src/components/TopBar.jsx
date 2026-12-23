// TopBar.jsx: the title of the current screen and the row of tab pills.

import { useEffect, useRef } from "react";
import { getText } from "../TextProperties.js";

export default function TopBar({ tabs, active_tab_name, onTabTap }) {
  const active_tab = tabs.find((tab) => tab.name === active_tab_name);
  const active_pill_ref = useRef(null); // the lit pill's <button>

  // Every time the active tab changes, scroll the pill row so it is visible
  useEffect(() => {
    active_pill_ref.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [active_tab_name]);

  return (
    <header className="topbar">
      <h1>{getText(active_tab.title_key)}</h1>
      <nav className="tabs">
        {tabs.map((tab) => {
          const is_active = tab.name === active_tab_name;
          return (
            <button
              key={tab.name}
              ref={is_active ? active_pill_ref : null}
              className={is_active ? "active" : ""}
              onClick={() => onTabTap(tab.name)}
            >
              {getText(tab.title_key)}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
