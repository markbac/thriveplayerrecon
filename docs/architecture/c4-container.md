# C4 level 2: containers

The tool is a static web app. Everything runs in the administrator's browser tab: nothing is sent anywhere.

```mermaid
C4Container
  title Containers for Thrive Player Recon

  Person(admin, "Club administrator", "Runs the tool")

  System_Boundary(app, "Thrive Player Recon - a static web page") {
    Container(ui, "Web app", "TypeScript, plain DOM", "File selection, results views, team sheets, team mappings, help, export buttons")
    Container(worker, "Reconcile worker", "Web Worker", "Reads the exports and runs the engine off the page's main thread")
    Container(engine, "Reconciliation engine", "TypeScript module reconcile_core", "Matches players, checks data quality, builds reports and WhatsApp text")
    ContainerDb(settings, "Browser storage", "localStorage", "Team mappings, name fuzziness, options, one-way codes and coach notes; optionally the managers file")
  }

  ContainerDb_Ext(fafile, "FA player report", "Excel file", "Club - Player Report, one row per player and team")
  ContainerDb_Ext(thrivefile, "Thrive data export", "Excel file", "One row per player with contacts, medical details and consents")
  ContainerDb_Ext(stafffile, "Managers file", "Excel or CSV file, optional", "Managers, assistant managers and their teams")
  ContainerDb_Ext(outputs, "Downloads", "Excel, zip and PDF files", "Full workbook, team files zip, not paying list, club PDF")

  Rel(admin, ui, "Uses")
  Rel(ui, worker, "Sends the chosen files to", "postMessage")
  Rel(worker, engine, "Calls")
  Rel(ui, engine, "Builds reports and exports with")
  Rel(ui, settings, "Reads and writes")
  Rel(admin, fafile, "Chooses or drops")
  Rel(admin, thrivefile, "Chooses or drops")
  Rel(admin, stafffile, "Chooses or drops")
  Rel(ui, outputs, "Downloads", "ExcelJS, fflate")
  Rel(ui, admin, "Shows WhatsApp text to copy")
```

## Responsibilities

| Container | Responsibility | Source |
| --- | --- | --- |
| Web app | Everything the user sees and clicks. Holds the current session state and calls the engine. Contains no matching logic | `web/src/app_ui.ts`, `help_content.ts`, `styles.css` |
| Reconcile worker | Reads the workbooks and runs the comparison without freezing the page, reporting progress as it goes | `web/src/worker.ts`, `reconcile_runner.ts` |
| Reconciliation engine | All logic that does not need a screen: matching, data quality, team membership and reports | `web/src/reconcile_core.ts` |
| Excel and zip | Reading the exports and writing styled workbooks and zips | `web/src/excel_io.ts` |
| Browser storage | Settings, one-way codes and coach notes. Never player data, except the managers file when the user ticks **Remember managers list on this device** | `web/src/settings.ts`, `club_data.ts`, `staff_store.ts` |

## Why the split matters

The engine has no screen code, so it runs the same in the worker, on the page and in the tests. See [decisions](decisions.md).
