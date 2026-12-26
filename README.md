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
  DataSearch.js            finds, filters and sorts the data
  Calculations.js          totals and other math
  Settings.js              theme, colour and language
  Backup.js                export and import a backup file
  ServiceWorker.js         opens the app without internet
  Version.js               the app version
  hooks/
    UseAppData.js          keeps the data in React state and saves it
    UseSettings.js         the same for the settings
    UseToday.js            today's date
  art/                     drawings: the app icon, the tab icons and the frame of the cards
  components/
    SwipeScreens.jsx       screens side by side, swipe to change
    TopBar.jsx             coloured bar at the top: the title of the tab
    TabBar.jsx             bar at the bottom: one button per tab
    Icon.jsx               the SVG icons (now only the direct debit one)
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

The icons of the tab bar are drawings made by André. They are in
`src/art/`: the big ones are the originals, and the app uses the small copies
(`...Small.png`, 108 x 108). Each tab chooses its drawing in `src/App.jsx`.

The app icon is also a drawing by André: `src/art/TrevoFinanceIcon.png` (1024 x 1024).
The app uses the copies in `public/icons/` (180 for the iPhone, 192 and 512 for
`manifest.json`). Keep new drawings in `src/art/`, never in `dist/`: every build deletes
that folder. To see a new app icon on the iPhone, export the data, remove the app from
the home screen, add it again and import the data.

The direct debit icon is the only other one, in `src/components/Icon.jsx`. It comes
from [SVG Repo](https://www.svgrepo.com/), made by
[Iconsax](https://github.com/lusaxweb/iconsax), free to use (MIT License).

## Font

The font is [Manrope](https://fonts.google.com/specimen/Manrope), by the
Manrope Project Authors, free to use (SIL Open Font License: see
`src/texts/fonts/Manrope-License.txt`). It is chosen at the top of `src/Styles.css`.
