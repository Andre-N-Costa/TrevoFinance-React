# TrevoFinance-React

TrevoFinance built with React, as a learning experiment.
The original app (plain HTML/CSS/JS) lives in the TrevoFinance repository.

## Run it on your PC

You need [Node.js](https://nodejs.org) (the LTS version) installed once.

First time only, in the terminal (downloads React and Vite into node_modules/):

```
npm.cmd install
```

Then, in VS Code, press **F5** (or Run > Start Debugging). The app opens in Edge (on Linux, in the default browser).

Without VS Code: `npm.cmd run dev`, then open
http://localhost:5173/TrevoFinance-React/

(`npm.cmd` is npm on Windows; plain `npm` can be blocked by PowerShell.)

Every time you save a file, the browser updates by itself.

## Publish it (GitHub Pages)

Only once: on GitHub, in the repository, **Settings > Pages > Source = GitHub Actions**.

Then, for every new version:

1. Raise the number in `src/Version.js`.
2. Commit and push to `main`. GitHub builds and publishes the app by itself
   (see the **Actions** tab).
3. Open https://andre-n-costa.github.io/TrevoFinance-React/

On the iPhone: open that address in Safari > Share > Add to Home Screen.
After a new version, close the app and open it again.

## Folder structure

```
index.html                 the page; React draws inside <div id="root">
vite.config.js             Vite settings (address on GitHub Pages, service worker)
.github/workflows/
  deploy.yml               publishes the app on every push to main
public/                    manifest.json and icons, to install on the iPhone
src/
  Main.jsx                 starts React
  App.jsx                  the whole app: the "tabs" array (add or remove a tab there)
  Styles.css               the look of the app
  TextProperties.js        getText(key): texts from the .properties files
  Storage.js               reads and writes the data in the browser
  DataChanges.js           add, update, delete: returns the new data
  Calculations.js          totals, sorting and money format
  Settings.js              theme, colour and language
  Backup.js                export and import a backup file
  ServiceWorker.js         opens the app without internet
  Version.js               the app version
  hooks/
    UseAppData.js          keeps the data in React state and saves it
    UseSettings.js         the same for the settings
    UseToday.js            today's date
  art/                     coloured drawings for the tab icons
  components/
    SwipeScreens.jsx       screens side by side, swipe to change
    TopBar.jsx             coloured bar at the top: the title of the tab
    TabBar.jsx             bar at the bottom: one button per tab
    Icon.jsx               every icon of the app
    TotalsCard.jsx         white card with the totals of a screen
    ServiceForm.jsx        form to add, edit or delete a service
    AmountInput.jsx        money field: type only digits
    ServiceCard.jsx        card of a service in "This month"
    PaymentForm.jsx        form to mark a payment as paid
    DirectDebitIcon.jsx    the direct debit icon
  screens/
    MonthScreen.jsx        "This month": totals and cards to pay
    HistoryScreen.jsx      "History": total of each month
    ServicesScreen.jsx     list of services
    SettingsScreen.jsx     "Settings": appearance, language, backup
  texts/
    Text_pt.properties     every text in Portuguese
    Text_en.properties     every text in English (same keys)
    fonts/                 the font of the app
```

## Icons

The icons inside the app come from [SVG Repo](https://www.svgrepo.com/).
They were made by [Iconsax](https://github.com/lusaxweb/iconsax) and are free
to use (MIT License).

They are all in `src/components/Icon.jsx`. To add one, copy its `<path>` lines
there with a new name, then use it anywhere: `<Icon name="folder" />`.

## Font

The font is [Manrope](https://fonts.google.com/specimen/Manrope), by the
Manrope Project Authors, free to use (SIL Open Font License: see
`src/texts/fonts/Manrope-License.txt`). It is chosen at the top of `src/Styles.css`.
