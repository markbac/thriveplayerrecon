# Changelog

All notable changes are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed
- Web app: the shared Neutralino UI look (the same as the maintainer's other apps). The tabs are in the top bar, behind ☰ on phones; Help, Getting the exports, Data protection, the offline copy and About are in a **Help** menu; light and dark mode and colour choice are under ◐. Result rows keep the same colours as the colour key and the Excel files, with darker versions in dark mode. The version is in the status bar and in About
- About (the Neutralino mark) shows the version, the date it was built, a **Help** button that opens How to use, and *More about this app*: everything stays in your browser, what the Help menu holds, and the offline copy

### Removed
- The Windows desktop app (`PlayerReconcile-<version>.exe`) is retired. The web app does everything it did and works offline from the zip; encrypted club data files made by the Windows app still open in it. Releases now carry the offline web zip only, and the **Download Windows app** link has gone from the top bar
- The Python engine and its tests. The results it gave are kept as recorded expected results, and the web app's tests still check against them

## [1.12.2] - 2026-11-25

### Security
- Web app: updated the build and test tools (Vite 6.4.6, Vitest 4.1.12) and the zip library (fflate 0.8.3), and the uuid library used by the Excel export (11.1.1), clearing all open Dependabot alerts. A malformed Excel file can no longer make the zip reader loop forever. No change to how the app works

## [1.12.1] - 2026-11-21

### Changed
- Club PDF: a player marked as paying the club directly shows **Club direct** in the Paying column of their team page (green, counted as paying), the team line says how many pay the club directly, and the club summary has a new **Paying the club directly** count (Paying through Thrive no longer includes them). Paid in full still shows as Yes

## [1.12.0] - 2026-11-21

### Added
- **Paying outside Thrive** (web and desktop): mark a player as **Pays the club directly** or **Paid in full** ("Paying outside Thrive" on the Not paying tab; desktop also right-click on Results). Marked players count as paying: they come off the Not paying list, the not paying WhatsApp messages and team counts. Paid in full shows exactly like an active Thrive direct debit everywhere (Yes, tick, thumbs up, mandate "Active"); pays the club directly shows as "Yes (pays the club directly)". FA registration checks are unchanged. Marks are listed on a new **Paying outside Thrive** tab, where they can be cleared, are stored only as one-way codes (no names) and are included in the encrypted club data file

## [1.11.0] - 2026-11-20

### Added
- **Left the club** (web and desktop): mark a player who has left but is still in the FA report ("Mark as left the club..." on the Not paying tab; desktop also right-click on Results). They are taken out of the results, team sheets, the not paying list, counts, WhatsApp messages and the club PDF, and listed on a new **Left the club** tab with a reminder to release them in the Whole Game System, where they can be put back. Only a one-way code (SHA-256 of the FAN ID) is stored, never names
- **Coach notes** (web and desktop, Coaches tab): a note per coach, kept against a one-way code of the coach's FAN ID. Notes go in a Notes column of the updated officials file, and a Notes column in the managers / officials file you load fills in coaches who have no note yet (matched by FAN ID or name; a note already in the app is never overwritten)
- **Export / import club data (encrypted)**: the left the club marks and coach notes in one file encrypted with a passphrase (AES-256-GCM, PBKDF2-SHA256), to move them to another computer. The web app and the Windows app open each other's files; importing merges (all marks, the newer note per coach)
- Web app: **What's new** in About shows this changelog (built in, so it works offline)
- **Updated officials file** (web and desktop, Coaches tab; desktop also File menu): a copy of your managers / club officials file with the FA Team Qualifications Report merged in. People are matched by name (Chris and Christopher are the same person); FA teams they are missing are added to Team(s), with their FAN and FA teams and roles; coaches only in the FA report are added (Team Coach or Team Manager as Manager, Assistant Team Coach as Assistant manager); team officials not in the FA report are flagged. Nobody is removed, your names, roles, phones and emails are kept, rows are coloured and a Changes column says what changed. Your own file is not changed

### Changed
- Updating an already updated officials file reuses its FAN, FA teams and roles, Notes and Changes columns instead of adding them again
- Coaches keep their FA role per team (for example "U9 White: Assistant Team Coach; U10 Green: Team Coach")
- Club PDF with the FA qualifications report: team pages, the Squads manager column and the officials page also list the people the FA report has on each team, marked "(FA report only)" when they are not in the officials file; officials the FA report does not have on that team are marked "(not in the FA report)"

## [1.10.1] - 2026-11-20

### Changed
- Club PDF summary: players in the club split into U4 to U6, U7 and over in a team, and U7 and over in training groups only (these add up to the club total); team places no longer count training groups
- Club PDF: the teams table is now **Squads**, on its own page

## [1.10.0] - 2026-11-20

### Added
- **Coaches reconciliation** (web and desktop apps): a new optional file, the **FA Team Qualifications Report** from the Whole Game System. Reconcile works with players only, coaches only (no Thrive export needed) or both. "Find my latest exports" also finds the report in Downloads
- **Coaches tab**: every team official with their teams, roles, highest coaching qualification and First Aid, Safeguarding and DBS expiry, in colour-coded bands: expired (red), within 1 month (light red), 1 to 3 months (orange), 3 to 6 months (yellow), 6 months or more (green) and not held (grey). Filter by band or by "Not in the officials file"
- Coaches compared with the managers / club officials file: officials in the FA report but not the file, officials with a team role in the file but not in the FA report, and team differences. Names are matched tolerantly (Chris and Christopher, Rick and Richard, Dave and David)
- **WhatsApp reminder** for a coach with something expired, not held or expiring within 6 months: says what is expiring, with placeholder text for what they need to do, and opens WhatsApp at their chat using the phone number in the officials file (or copy the text)
- Club PDF: a **Coaches' qualifications** section (expired, not held and expiring certificates by band with a colour key, teams the FA marks Incomplete, the comparison with the officials file and every coach's qualifications) and coach counts in the summary. The PDF can now be made from the coaches report alone

## [1.9.1] - 2026-11-20

### Changed
- Club PDF: the header uses the app's club logo and the Accredited Club / Lancashire FA badges; the footer shows only when the PDF was generated and the page number (the confidentiality note moves to the summary page); each coach is listed on their own line; U4, U5 and U6 ages are shown in years and months (for example `4y 7m`); training groups come after all the other teams
- Club PDF: a **Club summary** on the first page with the number of players in the club, each counted once even when they play in two teams, how many play in two or more teams (for example Saturday and Sunday; training groups do not count), team places, and how many are in the FA report, in Thrive, paying and not paying
- Club PDF: a **Club officials** page after the summary, with the Club President, the executive committee (vacant roles highlighted) and each team's managers and assistants, plus officials counts in the summary. It reads the managers file, which can now also be the **club officials file** (Name, Role, Second role, Exec Member, Team(s)); age-group roles such as `U5 Lead` and `U05 Assistant` are shown on the U4-U6 team pages. The existing managers file layouts still work
- Club PDF: the "Managers file notes" (teams with no manager listed) are no longer printed

## [1.9.0] - 2026-11-20

### Added
- **Club PDF: teams and players** (web and desktop apps, Step 3): one PDF on the WWFC document template (club badge, name and Accredited Club logo in the header; issue, page and date in the footer). It opens with a summary of every team (manager, players, in FA, in Thrive, paying, not paying), then a page per team listing its coaches and each player with their age, FA registration status, whether they are in Thrive and whether they are paying. Names and ages only: no dates of birth, contacts or medical details. Made entirely on the computer or in the browser, nothing is uploaded

### Changed
- **U4, U5 and U6 teams never map to an FA team**, whatever their Thrive name (for example `U05 26-27` or `U06 26-27`). They are treated as groups with no FA team even if mapped, and are no longer listed as unmapped

## [1.8.0] - 2026-11-13

### Added
- **Thrive only (no FA report)** runs (web and desktop apps): the FA report is now optional. With only the Thrive export you get team sheets, the Squad list, Copy for WhatsApp, Not paying, medical and consents lists, manager contacts and the Thrive data checks. Teams use Thrive's own team names, so no team mappings are needed. FA comparisons are marked **FA not checked** rather than flagging every player as missing from the FA. A lone Thrive export chosen in the FA box is moved to the Thrive box
- Web app: **Download Windows app** link in the top bar, opening the latest GitHub release where the `.exe` can be downloaded

### Changed
- Web app: the top bar stays at the top while scrolling, so Help, About and the downloads are always reachable

## [1.7.1] - 2026-11-13

### Fixed
- Web app showed the 1.6.0 creation date (12/11/2026 15:56) in version 1.7.0

### Changed
- The creation date and time is now stamped automatically, in UK time, when the desktop exe and the web app are built, instead of being edited by hand. Running from source shows "development build"
- New test checks the web app version matches `src/version.py`

## [1.7.0] - 2026-11-13

### Added
- **Squad list** tab (web and desktop apps) in the team Copy for WhatsApp window: a short list of what Thrive has for the team, with each player's name, date of birth and age in years and months (for example `5y 2m`), oldest first. 👍 marks an active Thrive direct debit (mandate) and 👎 marks none. It ends with a total (for example `Direct debit: 10 active, 1 without`), a legend and a data protection note, and shows the date and time it was made. Players only in the FA report are left out. If the Thrive export has no mandate column, the thumbs and total are left out

## [1.6.0] - 2026-11-12

### Added
- **Send to <Manager> on WhatsApp...** button (web and desktop apps) in the WhatsApp windows (team Copy for WhatsApp, Copy payment for WhatsApp, and Not paying when one team is chosen). It opens WhatsApp or WhatsApp Web at the manager's chat (`wa.me`) with the message, including edits, already filled in. UK numbers such as `07700 900010` are converted to `447700900010`
- Unpaid counts in the Team dropdowns (web and desktop apps) (Team sheets tab and the Not paying WhatsApp picker), for example `U12 Black (Alex Example) - 2 not paying` or `U10 Blue (Sam Green) - ✔ all paying`
- Web app: opt-in **Remember managers list on this device** tickbox in Step 1, so only the FA and Thrive files need choosing each week. Unticking deletes the stored copy (the desktop app already remembers the managers file path)

### Fixed
- Web app: a failed export now shows a message instead of failing silently
- Web app: Copy to clipboard reports when copying did not work, with a fallback for browsers that block the clipboard API
- Web app: dialogs move keyboard focus into themselves, keep Tab inside, and return focus when closed
- Web app: sortable column headings can be used with the keyboard (Enter or Space) and announce their sort order
- Web app: a problem in the chosen files is reported once instead of the files being read a second time

### Changed
- Web app: Ctrl+R only runs Reconcile once both files are chosen and you are not typing, so the browser's reload works otherwise
- Web app: the Excel library is loaded only when exporting, cutting the main download from about 1.1 MB to 120 KB

## [1.5.5] - 2026-11-12

### Added
- Made FA Club Portal (`https://clubs.thefa.com/`) and Thrive (`https://app.thrive4.com/`) URLs in the Help dialog clickable hyperlinks in both the web app and desktop app

## [1.5.4] - 2026-11-12

### Added
- Added manager greeting and introductory note at the start of the payment WhatsApp message (`Hi <Manager>, the following *<Team>* player(s) are currently showing as not paying fees in Thrive. Please pass the links and instructions below on to their parents to get this set up:`)

## [1.5.3] - 2026-11-12

### Changed
- Payment WhatsApp message now highlights only what is missing for each player in bold (`❌ *NOT SIGNED UP IN THRIVE (NO MEMBERSHIP)*` and/or `❌ *NO ACTIVE DIRECT DEBIT MANDATE SET UP*`)

## [1.5.2] - 2026-11-12

### Changed
- Added creation date/time (`BUILD_DATETIME`) to the desktop app and web app header, status bar and About dialog
- Changed the heading of the payment WhatsApp message from `*Not paying through Thrive*` to `*Currently not paying fees*`

## [1.5.1] - 2026-11-12

### Changed
- Clarified status labels in the not-paying WhatsApp message (`Registered with FA`, `Signed up in Thrive (membership)`, `Active Direct Debit mandate`) and removed the trailing disclaimer line

## [1.5.0] - 2026-11-12

### Added
- Added Thrive4 shop membership link, MemberHub portal link (`https://member.thrive4.com/`) and step-by-step Direct Debit mandate instructions to the bottom of the not-paying WhatsApp messages for managers (`whatsapp_not_paying`)
- GitHub Releases (`build-release.yml`) now also build and attach `PlayerReconcile-<version>-web.zip` containing the static website files ready to upload directly to any web server

## [1.4.0] - 2026-11-12

### Added
- Team selector dropdowns now show the team manager's name in brackets after the team name when known from the managers file, for example `U12 Black (Alex Example)` (`team_choice_label`)
- Per-team "Copy payment for WhatsApp..." button on the Team sheets tab (plus a "Not paying" tab inside the team "Copy for WhatsApp..." dialog), listing players in that team who are missing from Thrive or have no active direct debit mandate

## [1.3.2] - 2026-11-11

### Fixed
- Mobile file picker (Android / Pixel 10 Pro): removed restrictive `accept` filter on `<input type="file">` elements so Android's system file picker never greys out `.xlsx` or `.csv` files that have spaces, duplicate numbers or `application/octet-stream` MIME types from Downloads, WhatsApp or Google Drive; file format is detected directly from the file bytes (`PK` header for `.xlsx` or UTF-8 text for `.csv`)

## [1.3.0] - 2026-11-11

### Added
- Client-side web app (`web/`) running the reconciliation entirely in the visitor's browser with TypeScript, Vite, ExcelJS and `fflate`:
  - Privacy and security baseline (#13, #14): strict Content Security Policy (`connect-src 'none'`, `form-action 'none'`), no third-party CDNs or trackers, and `localStorage` restricted to user settings only (never player data)
  - Full port of file loading, column checks and the reconciliation engine (#15, #16), verified by a shared cross-engine parity test suite (`tests/parity/expected_parity.json`, `tests/test_parity.py`, `web/tests/parity.test.ts`) and a local real-export comparison script (`scripts/compare_real_exports.py`) (#17)
  - Responsive web interface (#18, #19, #20, #21, #22, #23, #24): Step 1 to 3 file pickers and drag-and-drop with Web Worker progress, Results views, Team sheets, Not paying, Missing consents, Team mappings with JSON settings export and import, Copy for WhatsApp, styled Excel and `.zip` exports (with printable Matchday sheets), built-in help and automated WCAG 2.1 AA accessibility checks (`axe-core`)
  - First-class mobile phone and Pixel 10 Pro UX: auto-collapsing Step 1–3 summary bar after reconciling on narrow screens, compact mobile Results view dropdown, sticky first table column for horizontal scrolling, native mobile "Share to app..." (`navigator.share`) in WhatsApp modals, 42px+ touch targets, 16px mobile inputs, swipeable tab bar and bottom-sheet modals
  - GitHub Pages deployment workflow (`.github/workflows/deploy-web.yml`) and downloadable offline `.zip` bundle (`PlayerReconcile-web-offline.zip`) (#25)

## [1.2.0] - 2026-11-11

### Added
- Missing consents: a new tab, Excel export and full-workbook sheet listing players in Thrive without photography, code of conduct or club rules consent (blank, No, declined and similar), photography first, with the answer shown. Only consents present in the export are checked. Team sheets gain a Consents column, team Excel files a Consents missing column, and the WhatsApp squad message warns about players without photography consent
- Matchday sheet: every team file (Export team files for managers, Export this team) now opens on a print-ready sheet (A4 landscape, one page wide, header repeated) with a Here column, parent contact and phone, emergency contact, highlighted medical alerts and Photos OK, plus blank lines for date, opponent, venue and kick-off
- Automated tests (`tests/`, pytest) using invented sample exports: loading and missing columns, reconciliation, consents, exports including the matchday sheet, and the GUI end to end. They run in the pipeline on every pull request and before every build
- Help > Getting the exports (and a "How to get these files" link in the Step 1 heading): step by step for the FA player report and the Thrive export, including every Thrive Manage table columns item to add

### Changed
- A Thrive export with missing columns is handled. If Name, Date of birth or Teams is missing, the error names the Manage table columns items to add. Any other missing item no longer stops the comparison: a message lists what is missing and what it is used for
- Without the mandate column (Active pre-authorisation), paying shows as Unknown instead of everyone being flagged as not paying, and the Not paying tab explains why

## [1.1.2] - 2026-11-09

### Changed
- Team sheets make non-payers obvious: the Paying column is now next to the name and says "✖ NOT PAYING (reason)" or "✔ Yes", non-payers have a strong red row in bold (with a key chip), the number not paying is shown in red above the list, and "Show only not paying" lists just them

## [1.1.1] - 2026-11-09

### Changed
- Not paying tab hides columns that are empty for every player, and says which ones. Exports are unaffected

### Fixed
- U4, U5, U6 and training groups are no longer treated as missing from the FA system. They show as "No FA needed" (grey) on team sheets, Not paying and the Excel files, and as "FA not needed" in WhatsApp messages. They are still checked for an active mandate and appear on Not paying without one
- New Results view "No FA team (U4-U6, training)"; "In Thrive, not in FA" now lists only players who should be registered with the FA
- U04 added to the default team mappings as a group with no FA team
- Build pipeline uses the Node 24 versions of the GitHub actions (checkout v7, setup-python v7, upload-artifact v7, download-artifact v8), removing the Node 20 deprecation warning

## [1.1.0] - 2026-11-09

### Changed
- Team sheets tab shows a compact list (player, age, where registered, FA status, mandate, main contact, medical Yes/No, note). Double-click or Enter opens all details grouped into Player, Contacts, Medical and Consents. Excel exports are unchanged
- Layout works in a smaller window (minimum 960x620): Team sheets buttons on their own row, text wraps to the window, Team mappings edit controls stay visible, dialog buttons stay visible
- Table columns are sized to their contents and row height follows the font, so text is not clipped at higher display scaling

### Added
- Previous / next team arrows on Team sheets (also Alt+Left / Alt+Right), with "n of N"
- "Not reconciled yet" notice on every results table until the first run, and a "Files changed" warning in Step 2 if different files are chosen after a run
- Progress window during Reconcile; files are read and compared in the background so the window stays responsive
- Copy for WhatsApp on the Not paying tab: name, team, in FA, in Thrive and active mandate for each player, for all teams or one team
- Search box on Team sheets (searches every field, including phones, emails and conditions) and on Not paying
- Click a column heading to sort on Team sheets and Not paying; numbers and dates sort by value
- Players with medical information show in red with a warning sign on Team sheets
- "Paying" column on Team sheets, and "Paying through Thrive" on team Excel files: Yes, no active mandate, or not in Thrive
- Remembers the window size and position, maximised state, last tab and last team between runs

## [1.0.0] - 2026-11-09

First release.

- Reconcile the FA player registration report with the Thrive data export by name and date of birth, with fuzzy name matching
- Results views: all players, needs attention, in Thrive not in FA, in FA not in Thrive, check match, team differs, data quality
- Data quality flags: adult date of birth, name matching a parent or carer, player too old for team, odd capitalisation, missing date of birth, possible duplicates
- Configurable Thrive to FA team mappings with defaults and suggestions for new teams
- Team sheets for managers with contacts, medical information and consents, coloured by FA, Thrive or both
- Not paying list for players with no active mandate or not in Thrive
- Excel export: full workbook with a sheet per team, a single team, or one file per team in a dated folder
- Option to leave medical details out of exports
- Data protection: a permanent UK GDPR banner in the app, a warning each time any export is clicked, and a confidentiality line on every exported sheet
- Easier use: find latest exports in Downloads, wrong-way-round file detection, help, tooltips, details window for any row
- Copy for WhatsApp: plain text for a team with squad, contacts, FA and Thrive sign-up status and direct debit status, plus a separate medical message, each with a data protection footnote and split into parts if long
- Optional managers file (Excel or CSV, two layouts) so manager and assistant manager names appear on team sheets, Excel files and WhatsApp text, with a template to fill in and a warning for teams with no manager
- Copy manager phone and Copy assistant phone buttons on the Team sheets tab
- Build and release pipeline that publishes the Windows exe from a version tag
