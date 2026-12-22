# Development

The tool is a client-side web app in `web/` (TypeScript and Vite). The Windows desktop app (Python and tkinter) was retired in December 2026; it is in the git history if it is ever needed.

## Layout

```text
web/
  src/reconcile_core.ts   matching, data quality and reports (no screen code)
  src/excel_io.ts         reading the exports and writing the Excel files and zips
  src/app_ui.ts           the screens, tabs, dialogs and settings
  src/help_content.ts     the built-in help
  public/nt/              the shared Neutralino UI kit, copied in by the kit's tools/sync.py: do not edit here
  tests/                  Vitest suite, with recorded expected results in tests/parity/
.github/workflows/        build-release.yml and deploy-web.yml
docs/                     guides and architecture
```

## Run from source

Requires Node.js 20 or later.

```bash
cd web
npm install
npm run dev
```

## Run the tests

```bash
cd web
npm test
```

| File | Covers |
| --- | --- |
| `tests/fixtures.ts` | Invented sample FA and Thrive exports written as real `.xlsx` files, with birth dates relative to the current season |
| `parity.test.ts` | Every row, team, WhatsApp message and report against `tests/parity/expected_parity.json`, recorded from the retired Python engine, so the answers stay what they have always been |
| `ui_privacy.test.ts` | The Content Security Policy, no network requests, no player data in `localStorage`, and `axe-core` WCAG 2.1 AA checks |
| `club_data.test.ts`, `paid_outside.test.ts` | One-way codes and the encrypted club data file, including one made by the Windows app (`tests/parity/club_data_vector.prdata`) |
| `coaches.test.ts`, `club_pdf.test.ts`, `team_contact.test.ts`, `ui_fixes.test.ts` | Coaches, the club PDF, team contacts and screen fixes |
| `version.test.ts` | The version in `package.json` and in the app match |

The pipeline runs the suite on every pull request and before every build, so a failing test stops a release. Never use real player data in tests.

## Build locally

```bash
cd web
npm run build
```

The site is written to `web/dist`, with the offline copy as `web/dist/PlayerReconcile-web-offline.zip`.

## Conventions

- British English in code comments, documentation and the app
- Keep `reconcile_core.ts` free of screen code. If it does not need a screen, it belongs in the engine
- Reports are built once in the engine and used by both the screen and Excel
- Markdown: ATX headings, `-` for bullets, tagged code blocks, no em dashes. Mermaid labels must not contain semicolons
- Use invented data in examples. Never commit player data

## Common changes

### Read another Thrive field

1. Add an entry to `THRIVE_FIELDS` in `reconcile_core.ts` with the heading text to look for
1. Add the value to the relevant report, for example `team_report`, and its header list
1. Update [data-model](architecture/data-model.md) if it is a new kind of field

### Add a results view

1. Add the title and a predicate to `RESULT_TABS` in `reconcile_core.ts`. The Excel export picks it up automatically
1. Add the title and a plain-English description to `VIEW_GROUPS` in `help_content.ts`

### Change the default team mapping

Edit `DEFAULT_TEAM_MAP` in `reconcile_core.ts`. Users can restore it from the Team mappings tab. A user who has already saved their own mapping keeps it until they reset.

### Add a nickname

Add it to `NICKNAMES` in `reconcile_core.ts`.

## Releasing

Releases are made from a tag. The pipeline tests and builds the web app and publishes the offline zip.

1. Decide the new version using [Semantic Versioning](https://semver.org/)
1. Update `version` in `web/package.json` and `VERSION` in `web/src/reconcile_core.ts` (a test checks they match)
1. In `CHANGELOG.md`, move the `Unreleased` entries under a new heading such as `## [1.1.0] - 2026-12-01`
1. Commit and merge to `main`
1. Tag and push

```bash
git checkout main
git pull
git tag v1.1.0
git push origin v1.1.0
```

The workflow then:

1. Fails if the tag is not `v` plus the version in `web/package.json`
1. Runs the tests and builds the site
1. Publishes a release with `PlayerReconcile-<version>-web.zip`, `SHA256SUMS.txt` and the matching `CHANGELOG.md` section as notes

If the workflow fails, fix the cause, delete the tag locally and on GitHub, and tag again.

```bash
git tag -d v1.1.0
git push origin :refs/tags/v1.1.0
```

To try a build without releasing, run the workflow manually from the **Actions** tab or open a pull request. The zip is kept as a build artifact for 30 days.

Merging to `main` also deploys the site to GitHub Pages and Hostinger (`deploy-web.yml`).

## Pipeline reference

See [deployment and pipeline](architecture/c4-deployment.md) for the diagram and design notes.

| Setting | Value |
| --- | --- |
| Runner | `ubuntu-latest` |
| Node.js | 22 |
| Permissions | `contents: read`, and `contents: write` for the release job only |
| Third-party actions | None |

## Possible next steps

- Manual match overrides so a confirmed "Check match" stops being flagged
- A command line front end for scheduled reports
