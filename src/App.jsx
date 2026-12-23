// App.jsx: the whole app. It keeps which tab is active and
// passes it to the top bar (pills) and to the screens (swipe).
//
//   tap a pill      -> active tab changes -> screens slide there
//   swipe a screen  -> active tab changes -> pill lights up
//
// It also keeps what more than one screen needs, each in its own hook:
//   app_data    services, payments and receipts  (useAppData)
//   settings    theme, colour and language       (useSettings)
//   today_text  today's date                     (useToday)

import { useState } from "react";
import TopBar from "./components/TopBar.jsx";
import SwipeScreens from "./components/SwipeScreens.jsx";
import MonthScreen from "./screens/MonthScreen.jsx";
import NextMonthScreen from "./screens/NextMonthScreen.jsx";
import HistoryScreen from "./screens/HistoryScreen.jsx";
import ServicesScreen from "./screens/ServicesScreen.jsx";
import SettingsScreen from "./screens/SettingsScreen.jsx";
import useAppData from "./hooks/UseAppData.js";
import useSettings from "./hooks/UseSettings.js";
import useToday from "./hooks/UseToday.js";

// The 5 tabs, from left to right.
// title_key = the key of the tab's name in src/texts/Text_pt.properties
const tabs = [
  { name: "month", title_key: "tab.month" },
  { name: "next", title_key: "tab.next" },
  { name: "history", title_key: "tab.history" },
  { name: "services", title_key: "tab.services" },
  { name: "settings", title_key: "tab.settings" },
];

export default function App() {
  // State: when it changes, React draws the app again by itself.
  const [active_tab_name, setActiveTabName] = useState("month");
  // All saved data. setAppData changes it, and it is saved by itself.
  const [app_data, setAppData] = useAppData();
  const [settings, changeSetting] = useSettings();
  const today_text = useToday();

  return (
    <>
      <TopBar
        tabs={tabs}
        active_tab_name={active_tab_name}
        onTabTap={setActiveTabName}
      />
      <SwipeScreens
        tabs={tabs}
        active_tab_name={active_tab_name}
        onSwipeToTab={setActiveTabName}
      >
        {/* One screen per tab, in the same order as the tabs above */}
        <MonthScreen
          app_data={app_data}
          setAppData={setAppData}
          today_text={today_text}
        />
        <NextMonthScreen app_data={app_data} today_text={today_text} />
        <HistoryScreen app_data={app_data} />
        <ServicesScreen app_data={app_data} setAppData={setAppData} />
        <SettingsScreen
          app_data={app_data}
          setAppData={setAppData}
          settings={settings}
          changeSetting={changeSetting}
        />
      </SwipeScreens>
    </>
  );
}
