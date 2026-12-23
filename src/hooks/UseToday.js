// UseToday.js: today as text ("2026-12-22").
//
// The app can stay open for days in the background. When you come back to it
// on another day, today_text changes and React draws every screen again,
// so "overdue" and the current month are always right.

import { useEffect, useState } from "react";
import { getTodayText } from "../Calculations.js";

export default function useToday() {
  const [today_text, setTodayText] = useState(getTodayText);

  useEffect(() => {
    // Setting the same text again does nothing, so no "if" is needed
    function onVisibilityChange() {
      setTodayText(getTodayText());
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    // React runs this when the app closes: stop listening
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  return today_text;
}
