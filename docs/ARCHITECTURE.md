# TrevoFinance-React: how the code connects

Version: complete app (all 5 screens, offline, publishing). Update this file with every code change.

## What runs when the app opens

```
index.html
  └─ <script src="/src/Main.jsx">
       ├─ Main.jsx: applySettings(loadSettings())  theme, colour, language
       ├─ Main.jsx: register ServiceWorker.js  (published version only)
       └─ Main.jsx: createRoot(#root).render(<App />)
            └─ App.jsx  (state: active_tab_name = "month")
                 ├─ useAppData() -> loadData() from localStorage
                 ├─ useSettings() -> theme, colour, language
                 ├─ useToday()    -> "2026-12-22", new when you come back another day
                 ├─ <TopBar>        title + 5 pills
                 └─ <SwipeScreens>  5 <section> side by side
                      └─ <MonthScreen> <NextMonthScreen> <HistoryScreen> <ServicesScreen> <SettingsScreen>
```

## React in one line

A component is a function that returns what to draw. When its **state**
(`useState`) changes, React calls the function again and updates the page.
Data goes down to children as **props**; children tell the parent about a
change by calling a function the parent gave them (`onTabTap`, `onSwipeToTab`).

## Flows

```
tap pill "Services"
  TopBar: onClick -> onTabTap("services")
  App: setActiveTabName("services")  -> React redraws App
    TopBar: pill lit, title "Services", useEffect scrolls pill into view
    SwipeScreens: useEffect sees the new tab -> screens_element.scrollTo(...)

swipe to the next screen
  SwipeScreens: onScroll fires many times -> waits until 100 ms with no scroll
    -> onSwipeToTab(getVisibleTabName())
  App: setActiveTabName(...) -> pill and title follow
    SwipeScreens: useEffect sees the screen is already there -> does nothing

setAppData(new_data)  (any screen that changes data)
  App: app_data changes -> React redraws the screens
  UseAppData: useEffect sees the change -> saveData(app_data) -> localStorage

tap a service in the list (or "Add service")
  ServicesScreen: setEditingId(service.id)  (or "new")
    -> React redraws -> <ServiceForm> appears, filled in (or empty)

type in the form
  ServiceForm: onChange -> setName / setSubservices / setMembers
    -> only the state of the form changes; the saved data does not

tap Save
  ServiceForm: findError() -> a problem? show it in red and stop
    -> onSave(form_service)
  ServicesScreen: updateService(app_data, editing_id, form_service)  (or addService)
    -> returns a NEW app_data -> setAppData(...) -> redraw + save (flow above)
    -> setEditingId(null) -> the form closes

tap Delete
  ServicesScreen: confirm -> deleteService(app_data, editing_id) -> setAppData(...)
    old payments stay, with a copy of the service name

"This month" is drawn
  MonthScreen: getMonthStatus(app_data, shown_month) -> rows + totals
    -> one <ServiceCard> per row: to pay first, paid at the end

tap a card (or one payment inside it)
  ServiceCard: onPaymentTap(subservice_id)
  MonthScreen: setOpenPayment({ service_id, subservice_id }) -> <PaymentForm> appears

tap Confirm (or "Mark as unpaid")
  PaymentForm: onConfirm(amount)  (or onUnmark)
  MonthScreen: markPaid(app_data, ...)  (or unmarkPaid) -> setAppData(...)
    -> React draws again: the card moves to the paid group, the totals change

tap a person
  ServiceCard: onMemberTap(member_row)
  MonthScreen: markReceived / unmarkReceived -> setAppData(...)

tap ‹ or ›
  MonthScreen: setShownMonth(addMonths(shown_month, -1 or 1)) -> drawn for that month

"Next month" is drawn
  NextMonthScreen: getNextMonthEstimate(app_data) -> rows + totals  (only shows data)

tap a month in "History"
  HistoryScreen: setOpenedMonth(month) -> <MonthDetail> appears below it
    getMonthPayments + getMonthReceipts -> one <DetailRow> each

tap a theme, colour or language
  SettingsScreen: changeSetting("language", "en")
  UseSettings: applySettings(new_settings)  -> page colours, language of getText()
    -> saveSettings(...) -> localStorage
    -> setSettings(...)  -> React redraws App, so every getText() runs again

tap "Import data"
  SettingsScreen: file picker -> readBackupFile(file) -> confirm -> setAppData(backup_data)

tap "Export data"
  SettingsScreen: exportBackupFile(app_data) -> share sheet (iPhone) or download (PC)
```

## Publish and offline

```
push to main
  .github/workflows/deploy.yml: npm ci -> npm run build -> dist/ -> GitHub Pages

npm run build
  vite.config.js (addServiceWorker): copies src/ServiceWorker.js to dist/,
    with the list of built files and a new cache name

the published app opens
  ServiceWorker.js: install  -> saves a copy of every file in the cache
                    activate -> deletes the caches of older builds of THIS app
                    fetch    -> internet first; without internet, the saved copy
```

The original app is on the same website, so everything saved in the browser has
its own name here: `trevofinance-react-data`, `trevofinance-react-settings` and
caches starting with `TrevoFinance-React-`.

## Files

| File | Role |
| --- | --- |
| `index.html` | Page with `<div id="root">`; loads `src/Main.jsx` |
| `vite.config.js` | Vite settings; `base` = path on GitHub Pages; puts the service worker in `dist/` |
| `.github/workflows/deploy.yml` | Builds and publishes on every push to main |
| `public/` | `manifest.json` and icons (install on the iPhone); copied to `dist/` as they are |
| `.vscode/launch.json` | VS Code Run button (F5): starts the app server (Vite), then opens the app in Edge |
| `src/Main.jsx` | Applies the settings, starts React, registers the service worker |
| `src/App.jsx` | List of tabs; keeps `active_tab_name`, `app_data`, `settings`, `today_text` |
| `src/components/TopBar.jsx` | Title and pills; calls `onTabTap` |
| `src/components/SwipeScreens.jsx` | Sideways scroll with snap; calls `onSwipeToTab` |
| `src/components/ServiceForm.jsx` | Form to add/edit/delete a service; keeps what you type in its own state |
| `src/components/AmountInput.jsx` | ATM-style money field; the parent keeps the value, in cents |
| `src/components/ServiceCard.jsx` | Card of one service in "This month": status, payments and people |
| `src/components/PaymentForm.jsx` | Form to mark as paid, change the amount or undo |
| `src/components/DirectDebitIcon.jsx` | The direct debit drawing (SVG) |
| `src/screens/MonthScreen.jsx` | "This month": totals and cards; keeps `shown_month` and `open_payment` |
| `src/screens/ServicesScreen.jsx` | List of services; keeps `editing_id` (which one is open in the form) |
| `src/components/TextWithAmount.jsx` | A text with a bold amount in the place of `{0}` |
| `src/screens/NextMonthScreen.jsx` | "Next month": expected amounts; no state |
| `src/screens/HistoryScreen.jsx` | "History": total per month; keeps `opened_month` |
| `src/screens/SettingsScreen.jsx` | "Settings": theme, colour, language, backup, delete data, version |
| `src/DataChanges.js` | `addService` / `updateService` / `deleteService`, `markPaid` / `unmarkPaid`, `markReceived` / `unmarkReceived`: return a new `app_data`, never change the old one |
| `src/Calculations.js` | Math on the data (`getMonthStatus`, `getNextMonthEstimate`, `getHistory`...), months and money format; never saves or draws |
| `src/Storage.js` | `loadData` / `saveData` / `convertOldData`; key `"trevofinance-react-data"` (separate from the real app) |
| `src/hooks/UseAppData.js` | Hook: `app_data` state, saved on every change |
| `src/hooks/UseSettings.js` | Hook: `settings` state; `changeSetting` applies and saves |
| `src/hooks/UseToday.js` | Hook: today's date, updated when you come back to the app |
| `src/Settings.js` | `loadSettings` / `saveSettings` / `applySettings`; lists of themes, colours and languages |
| `src/Backup.js` | `exportBackupFile` / `readBackupFile`; also reads backups of the original app |
| `src/ServiceWorker.js` | Offline copy of the app (see above) |
| `src/Version.js` | Version shown in "Settings"; raise it when you publish |
| `src/TextProperties.js` | `getText(key, ...values)` from the `.properties` files; `setTextLanguage` |
| `src/texts/Text_pt.properties`, `Text_en.properties` | All UI texts (same keys) |
| `src/Styles.css` | Colours (light/dark) and layout |
