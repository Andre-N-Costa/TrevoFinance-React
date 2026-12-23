// App.jsx: the whole app. It keeps which tab is active and shows the
// top bar, the screens and the tab bar. Only the screens move.
//
//   tap a tab       -> screens slide there
//   screens move    -> active tab changes -> its button lights up
//                                         and the title at the top changes
//   (after a tap or with a swipe, it is the same)
//
// It also keeps what more than one screen needs, each in its own hook:
//   app_data    services, payments and receipts  (useAppData)
//   settings    theme, colour and language       (useSettings)
//   today_text  today's date                     (useToday)
// and what the buttons of the top bar change: the month and the open service.

import { useEffect, useRef, useState } from "react";
import SwipeScreens from "./components/SwipeScreens.jsx";
import TabBar from "./components/TabBar.jsx";
import TopBar from "./components/TopBar.jsx";
import MonthScreen from "./screens/MonthScreen.jsx";
import NextMonthScreen from "./screens/NextMonthScreen.jsx";
import HistoryScreen from "./screens/HistoryScreen.jsx";
import ServicesScreen from "./screens/ServicesScreen.jsx";
import SettingsScreen from "./screens/SettingsScreen.jsx";
import useAppData from "./hooks/UseAppData.js";
import useSettings from "./hooks/UseSettings.js";
import useToday from "./hooks/UseToday.js";
import { addMonths, getMonthName, getMonthOfDate } from "./Calculations.js";
import { getText } from "./TextProperties.js";

// The 5 tabs, from left to right.
// title_key = the key of the tab's name in src/texts/Text_pt.properties
// icon_name = one of the drawings in src/components/Icon.jsx
const tabs = [
  { name: "month", title_key: "tab.month", icon_name: "calendar_edit" },
  { name: "next", title_key: "tab.next", icon_name: "calendar_search" },
  { name: "history", title_key: "tab.history", icon_name: "clock" },
  { name: "services", title_key: "tab.services", icon_name: "squares" },
  { name: "settings", title_key: "tab.settings", icon_name: "setting" },
];

export default function App() {
  // State: when it changes, React draws the app again by itself.
  const [active_tab_name, setActiveTabName] = useState("month");
  // All saved data. setAppData changes it, and it is saved by itself.
  const [app_data, setAppData] = useAppData();
  const [settings, changeSetting] = useSettings();
  const today_text = useToday();
  const screens_ref = useRef(null); // the <main> that scrolls sideways

  // The month in "This month" ("2026-12"). Starts on the current month;
  // the arrows let you go back to pay or fix a previous month.
  const current_month = getMonthOfDate(today_text);
  const [shown_month, setShownMonth] = useState(current_month);

  // A new month started while the app was open: show it
  useEffect(() => {
    setShownMonth(current_month);
  }, [current_month]);

  // Which service is open in the form of "Services":
  // null = form closed, "new" = adding one, or the id of the one being edited.
  const [editing_id, setEditingId] = useState(null);
  // Closed too when the service no longer exists (data deleted or imported)
  const is_service_open =
    editing_id === "new" ||
    app_data.services.some((service) => service.id === editing_id);

  // Slides to a screen. On the way, SwipeScreens updates the active tab.
  function slideToTab(tab_index) {
    const screens_element = screens_ref.current;
    screens_element.scrollTo({
      left: tab_index * screens_element.clientWidth,
      behavior: "smooth",
    });
  }

  // The top bar: one title per tab, in the same order as the tabs above
  const top_bar_rows = [
    {
      title: getMonthName(shown_month),
      button_before: (
        <button
          type="button"
          aria-label={getText("month.previous")}
          onClick={() => setShownMonth(addMonths(shown_month, -1))}
        >
          ‹
        </button>
      ),
      button_after: (
        <button
          type="button"
          aria-label={getText("month.next")}
          onClick={() => setShownMonth(addMonths(shown_month, 1))}
        >
          ›
        </button>
      ),
    },
    { title: getMonthName(addMonths(current_month, 1)) },
    { title: getText("tab.history") },
    {
      title: getText("tab.services"),
      // Hidden while the form is open, so a tap cannot erase what you typed
      button_after: !is_service_open && (
        <button
          type="button"
          aria-label={getText("services.add")}
          onClick={() => setEditingId("new")}
        >
          +
        </button>
      ),
    },
    { title: getText("tab.settings") },
  ];

  return (
    <>
      <TopBar
        tabs={tabs}
        active_tab_name={active_tab_name}
        rows={top_bar_rows}
      />
      <SwipeScreens
        tabs={tabs}
        screens_ref={screens_ref}
        onTabInView={setActiveTabName}
      >
        {/* One screen per tab, in the same order as the tabs above */}
        {/* A different key for each month closes the form when the month changes */}
        <MonthScreen
          key={shown_month}
          app_data={app_data}
          setAppData={setAppData}
          shown_month={shown_month}
        />
        <NextMonthScreen app_data={app_data} />
        <HistoryScreen app_data={app_data} />
        <ServicesScreen
          app_data={app_data}
          setAppData={setAppData}
          editing_id={editing_id}
          setEditingId={setEditingId}
          is_form_open={is_service_open}
        />
        <SettingsScreen
          app_data={app_data}
          setAppData={setAppData}
          settings={settings}
          changeSetting={changeSetting}
        />
      </SwipeScreens>
      <TabBar
        tabs={tabs}
        active_tab_name={active_tab_name}
        onTabTap={slideToTab}
      />
    </>
  );
}
