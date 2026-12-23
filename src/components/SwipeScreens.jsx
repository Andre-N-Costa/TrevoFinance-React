// SwipeScreens.jsx: the screens side by side. Swipe left/right to change.
//
//   active tab changes (pill tap) -> slide to that screen
//   swipe stops on a screen       -> tell App which tab it is

import { useEffect, useRef } from "react";

export default function SwipeScreens({
  tabs,
  active_tab_name,
  onSwipeToTab,
  children,
}) {
  const screens_ref = useRef(null); // the <main> that scrolls sideways
  const scroll_timer_ref = useRef(null);

  // The tab whose screen fills most of the view right now.
  function getVisibleTabName() {
    const screens_element = screens_ref.current;
    const tab_index = Math.round(
      screens_element.scrollLeft / screens_element.clientWidth,
    );
    return tabs[tab_index].name;
  }

  // When the active tab changes, slide to its screen (if not there yet)
  useEffect(() => {
    if (active_tab_name === getVisibleTabName()) return;
    const screens_element = screens_ref.current;
    const tab_index = tabs.findIndex((tab) => tab.name === active_tab_name);
    screens_element.scrollTo({
      left: tab_index * screens_element.clientWidth,
      behavior: "smooth",
    });
  }, [active_tab_name]);

  // "scroll" fires many times while swiping: wait until it stops (100 ms)
  function onScreensScroll() {
    clearTimeout(scroll_timer_ref.current);
    scroll_timer_ref.current = setTimeout(() => {
      onSwipeToTab(getVisibleTabName());
    }, 100);
  }

  return (
    <main className="screens" ref={screens_ref} onScroll={onScreensScroll}>
      {children.map((screen, screen_index) => (
        <section className="screen" key={tabs[screen_index].name}>
          {screen}
        </section>
      ))}
    </main>
  );
}
