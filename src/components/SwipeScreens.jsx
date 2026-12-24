// SwipeScreens.jsx: the screens side by side. Swipe left/right to change.
//
// Every time the screens move, it tells App which tab is in view.
// The sliding and the stop on one whole screen are done by Styles.css (.screens).

export default function SwipeScreens({ tabs, screens_ref, onTabInView }) {
  // The tab in view = the one whose screen fills most of the space
  function onScreensScroll() {
    const screens_element = screens_ref.current;
    const tab_index = Math.round(
      screens_element.scrollLeft / screens_element.clientWidth,
    );
    onTabInView(tab_index);
  }

  return (
    <main className="screens" ref={screens_ref} onScroll={onScreensScroll}>
      {tabs.map((tab) => (
        <section className="screen" key={tab.title_key}>
          {tab.screen}
        </section>
      ))}
    </main>
  );
}
