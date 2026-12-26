# TrevoFinance-React: how the code connects

Version: complete app (all 4 screens, offline, publishing). Update this file with every code change.

## What runs when the app opens

```
index.html
  └─ <script src="/src/Main.jsx">
       ├─ Main.jsx: applySettings(loadSettings())  theme, colour, language
       ├─ Main.jsx: register ServiceWorker.js  (published version only)
       └─ Main.jsx: createRoot(#root).render(<App />)
            └─ App.jsx  (state: active_tab_index = 0, the first tab)
                 ├─ useAppData() -> loadData() from localStorage
                 ├─ useSettings() -> theme, colour, language
                 ├─ useToday()    -> "2026-12-22", new when you come back another day
                 ├─ <TopBar>        4 titles in the same place, only the active one is visible
                 ├─ <SwipeScreens>  4 <section> side by side
                 │    └─ <MonthScreen> <HistoryScreen> <ServicesScreen> <SettingsScreen>
                 │         each one starts with a <TotalsCard>, except Settings
                 └─ <TabBar>        4 buttons at the bottom, each with its drawing
```

## React in one line

A component is a function that returns what to draw. When its **state**
(`useState`) changes, React calls the function again and updates the page.
Data goes down to children as **props**; children tell the parent about a
change by calling a function the parent gave them (`onTabTap`, `onTabInView`).

## Tabs

Everything about a tab is in one item of the `tabs` array, in `src/App.jsx`:
its name, icon, screen and, if it needs them, its own title and buttons for the top bar.
`TopBar`, `SwipeScreens` and `TabBar` all draw from that array, so they always match.

- Remove a tab: delete its item (and its screen's import, no longer used).
- Reorder: move its item. The app opens on the first one.
- Add a tab: create the screen, import it in `App.jsx`, add an item. Its name goes in both
  `.properties` files, and its drawing in `src/art/`.
- Drawing (`icon_image`): put the PNG (108 x 108) in `src/art/`, import it in
  `App.jsx`. `TabBar` shows it in colour when the tab is active, grey and faded when it isn't.
  In dark mode it gets a thin white outline (`--image-outline` in `Styles.css`), so dark lines can be seen.
- The icon of the active tab grows and the others shrink: `transform: scale` in `Styles.css`,
  below `.tab_bar .tab_image`. Delete that block for icons that always have the same size.

## Flows

```
tap "Services" in the bar at the bottom
  TabBar: onClick -> onTabTap(2)
  App: slideToTab(2) -> screens_element.scrollTo(...) -> the screens move (below)

the screens move (swipe, or after a tap)
  SwipeScreens: onScroll -> onTabInView(the tab that fills most of the space)
  App: setActiveTabIndex(...) -> React redraws App (only if the tab changed)
    TabBar: the button of that tab gets the class "active" (main colour, icon grows)
    TopBar: its title gets the class "active" -> Styles.css fades it in, and the old one out

setAppData(new_data)  (any screen that changes data)
  App: app_data changes -> React redraws the screens
  UseAppData: useEffect sees the change -> saveData(app_data) -> localStorage

tap a service in the list (or the "+" at the top)
  ServicesScreen: setEditingId(service.id)  (the "+" is in App: setEditingId("new"))
    -> React redraws -> <ServiceForm> appears, filled in (or empty),
       and scrolls until it is visible

type in the form
  ServiceForm: onChange -> setName / setSubservices / setMembers
    -> only the state of the form changes; the saved data does not

tap a month in the form
  MonthPicker: onMonthTap(3) -> onDueMonthsChange([..., 3])  (or without it, if it was chosen)
  ServiceForm: setDueMonths(...) -> saved as service.dueMonths ([] = every month)

tap Save
  ServiceForm: findError() -> a problem? show it in red and stop
    -> onSave(form_service)
  ServicesScreen: updateService(app_data, editing_id, form_service)  (or addService)
    -> returns a NEW app_data -> setAppData(...) -> redraw + save (flow above)
    -> setEditingId(null) -> the form closes

tap Delete
  ServicesScreen: confirm -> deleteService(app_data, editing_id) -> setAppData(...)
    the service stays saved, with isActive: false (see "Deleted services")

"This month" is drawn
  MonthScreen: getMonthStatus(app_data, shown_month) -> rows + totals
    getMonthServices: active services due in that month (dueMonths), or anything already paid in it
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
  App: setShownMonth(addMonths(shown_month, -1 or 1)) -> drawn for that month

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

Installed on the iPhone, `#root` is `100lvh` tall instead of `100dvh` (Styles.css):
iOS leaves the clock area out of `100dvh`, and there was an empty strip below the tab bar.

## Deleted services

Deleting a service only changes `isActive` to `false`: it stays in `app_data.services`, so every
month can still find it.

| Service | "This month" | "Services" and its average |
| --- | --- | --- |
| `isActive: true` | the months in `dueMonths`, and any month where it was paid | yes |
| `isActive: false` | only the months where it was paid (or money was received) | no |

In a month where the service is no longer expected (deleted, or moved to other months), only the
payments that were made are shown (`getMonthSubservices`), so nothing is left "to pay".

## Where does a function go?

| What it does | File |
| --- | --- |
| Makes text to show on screen (money, dates, names) | `src/TextFormat.js` |
| Works with dates and months | `src/Dates.js` |
| Finds, filters or sorts the data | `src/DataSearch.js` |
| Math on the data (totals, averages, is it late) | `src/Calculations.js` |
| Changes the data | `src/DataChanges.js` |
| Reads or saves the data | `src/Storage.js` |
| Only makes sense inside one component | in the file of that component |

## Files

| File | Role |
| --- | --- |
| `index.html` | Page with `<div id="root">`; loads `src/Main.jsx` |
| `vite.config.js` | Vite settings; `base` = path on GitHub Pages; puts the service worker in `dist/` |
| `.github/workflows/deploy.yml` | Builds and publishes on every push to main |
| `public/` | `manifest.json` and the app icon in 3 sizes (`icons/icon-180.png`, `icon-192.png`, `icon-512.png`, made from `src/art/TrevoFinanceIcon.png`, without transparency); copied to `dist/` as they are |
| `.vscode/launch.json` | VS Code Run button (F5): starts the app server (Vite), then opens the app (Windows: Edge; Linux: default browser) |
| `src/Main.jsx` | Applies the settings, starts React, registers the service worker |
| `src/App.jsx` | The `tabs` array (see "Tabs"); keeps `active_tab_index`, `app_data`, `settings`, `today_text`, and what the top bar buttons change: `shown_month`, `editing_id` |
| `src/components/SwipeScreens.jsx` | Sideways scroll with snap; calls `onTabInView` |
| `src/components/TabBar.jsx` | Bar at the bottom, one button per tab; calls `onTabTap` |
| `src/components/Icon.jsx` | The SVG icons, only one now: `<Icon name="refresh" />`, in the direct debit mark. From [SVG Repo](https://www.svgrepo.com/) (made by Iconsax, MIT License) |
| `src/art/` | Coloured drawings made by André. The app uses the `...Small.png` copies (108 x 108, shown at 36 px): `TabThisMonthSmall.png` (from `TabThisMonth-v3.png`), `TabHistorySmall.png`, `TabServicesSmall.png` and `TabSettingsSmall.png`. `CardFrameSmall.png` (360 x 360, from `portrait.png`) is the frame of every card: `border-image` in `Styles.css`, next to `.card`. The others are originals, not in the built app |
| `src/components/TopBar.jsx` | Coloured bar at the top, always in place: the title of the active tab and up to two buttons |
| `src/components/TotalsCard.jsx` | White card with the totals of a screen, each one with its name |
| `src/components/ServiceForm.jsx` | Form to add/edit/delete a service; keeps what you type in its own state |
| `src/components/MonthPicker.jsx` | The 12 months of the service form; the parent keeps the chosen ones (`due_months`) |
| `src/components/AmountInput.jsx` | ATM-style money field; the parent keeps the value, in cents |
| `src/components/ServiceCard.jsx` | Card of one service in "This month": status, payments and people |
| `src/components/PaymentForm.jsx` | Form to mark as paid, change the amount or undo |
| `src/components/DirectDebitIcon.jsx` | The direct debit icon: arrows in a purple circle |
| `src/screens/MonthScreen.jsx` | "This month": totals and cards; keeps `open_payment` |
| `src/screens/ServicesScreen.jsx` | Average cost per month, list of services and the form (`editing_id`, which one is open, is in App) |
| `src/screens/HistoryScreen.jsx` | "History": total per month; keeps `opened_month` |
| `src/screens/SettingsScreen.jsx` | "Settings": theme, colour, language, backup, delete data, version |
| `src/DataChanges.js` | `addService` / `updateService` / `deleteService`, `markPaid` / `unmarkPaid`, `markReceived` / `unmarkReceived`: return a new `app_data`, never change the old one |
| `src/DataSearch.js` | Finds, filters and sorts the data (`getActiveServices`, `getMonthServices`, `getPayment`, `sortByDueDay`...); never changes it |
| `src/Calculations.js` | Math on the data (`getMonthStatus`, `getHistory`, `isOverdue`...); uses `DataSearch.js`; never saves, draws or makes text |
| `src/Dates.js` | Dates and months as saved in the data (`getMonthKey`, `getTodayText`, `addMonths`...) |
| `src/TextFormat.js` | Values turned into text for the screen: money, month names, dates, service names (`formatMoney`, `getMonthName`, `getDateText`...) |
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
| `src/texts/fonts/` | Font files. The app uses `Manrope.ttf` (Manrope, free, SIL Open Font License), chosen in `@font-face` at the top of `Styles.css`; the `.zip` files are other fonts to try, not used |
| `src/Styles.css` | Font, colours (light/dark) and layout |
