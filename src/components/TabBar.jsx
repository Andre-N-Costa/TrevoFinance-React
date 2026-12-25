// TabBar.jsx: the bar at the bottom, with one button per tab (icon + name).
// All the tabs are always there; the active one is in the main colour.

import Icon from "./Icon.jsx";
import { getText } from "../TextProperties.js";

export default function TabBar({ tabs, active_tab_index, onTabTap }) {
  return (
    <nav className="tab_bar">
      {tabs.map((tab, tab_index) => (
        <button
          key={tab.title_key}
          className={tab_index === active_tab_index ? "active" : ""}
          onClick={() => onTabTap(tab_index)}
        >
          {tab.icon_image ? (
            <img className="tab_image" src={tab.icon_image} alt="" />
          ) : (
            <Icon name={tab.icon_name} />
          )}
          {getText(tab.title_key)}
        </button>
      ))}
    </nav>
  );
}
