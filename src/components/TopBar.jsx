// TopBar.jsx: the coloured bar at the top of the app, always in place.
// It has one row per tab, all in the same spot: a title, and a button on
// each side (optional). Only the row of the active tab is visible:
//
//   ‹     December 2026     ›
//
// When the active tab changes, one row fades out and the other fades in.
// Styles.css does it (.top_bar), with the class of each row:
//   "before" = its tab is to the left of the active one: hidden, a bit to the left
//   "active" = visible
//   "after"  = its tab is to the right: hidden, a bit to the right

// rows: one { title, button_before, button_after } per tab, in the same order.
export default function TopBar({ tabs, active_tab_name, rows }) {
  const active_index = tabs.findIndex((tab) => tab.name === active_tab_name);

  function getRowClass(row_index) {
    if (row_index < active_index) return "before";
    if (row_index > active_index) return "after";
    return "active";
  }

  return (
    <header className="top_bar">
      {rows.map((row, row_index) => (
        <div className={getRowClass(row_index)} key={tabs[row_index].name}>
          {row.button_before}
          {/* A new key when the title changes (another month): it fades in too */}
          <h1 key={row.title}>{row.title}</h1>
          {row.button_after}
        </div>
      ))}
    </header>
  );
}
