// UseAppData.js: keeps all the app data in React state, and saves it
// to the browser every time it changes.
//
//   const [app_data, setAppData] = useAppData();
//   setAppData(new_data)  -> screens redraw  +  data is saved
//
// A "hook" is a function whose name starts with "use" and that uses
// other hooks (useState, useEffect). It lets App.jsx stay short.

import { useEffect, useState } from "react";
import { loadData, saveData } from "../Storage.js";

export default function useAppData() {
  // loadData runs only once, when the app opens
  const [app_data, setAppData] = useState(loadData);

  // Runs after every change of app_data: write it to the browser
  useEffect(() => {
    saveData(app_data);
  }, [app_data]);

  return [app_data, setAppData];
}
