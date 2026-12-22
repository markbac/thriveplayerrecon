# Deployment and pipeline

## Where the tool runs

The web app is a static site. It is served from GitHub Pages and Hostinger, or opened from the offline zip, and then runs entirely in the administrator's browser.

```mermaid
C4Deployment
  title Deployment of Thrive Player Recon

  Deployment_Node(host, "Static hosting", "GitHub Pages or Hostinger") {
    Container(site, "Site files", "HTML, JavaScript, CSS", "Served as they are, no server-side code")
  }
  Deployment_Node(pc, "Administrator's computer", "Any current browser") {
    Container(app, "Thrive Player Recon", "TypeScript in the browser", "Web app, worker and engine")
    ContainerDb(ls, "localStorage", "Browser storage", "Settings only, no player data")
    ContainerDb(files, "Excel files", "xlsx", "Exports in, downloads out")
  }

  Rel(site, app, "Loaded once into")
  Rel(app, ls, "Reads and writes")
  Rel(app, files, "Reads and downloads")
```

## Build and release pipeline

Two workflows run on GitHub Actions:

- `deploy-web.yml` tests and builds the site on every change, and publishes it to GitHub Pages and Hostinger when `main` changes
- `build-release.yml` tests and builds the offline zip, and publishes a release when a version tag is pushed

```mermaid
flowchart TD
  dev["Developer pushes a change"] --> trig{"What was pushed?"}
  trig -->|"Pull request or push to main"| build
  trig -->|"Tag starting with v"| build
  trig -->|"Manual run"| build

  subgraph build["Job: test and build on an Ubuntu runner"]
    b1["Check out and set up Node.js 22"] --> b2["Read version from web/package.json"]
    b2 --> b3{"Is this a tag?"}
    b3 -->|"Yes"| b4["Tag must equal v plus the version"]
    b3 -->|"No"| b5
    b4 --> b5["npm ci, npm test, npm run build"]
    b5 --> b6["Name the zip and write SHA256SUMS.txt"]
    b6 --> b7["Upload the zip as a build artifact"]
  end

  build --> rel{"Is this a tag?"}
  rel -->|"No"| done["Artifact kept for 30 days"]
  rel -->|"Yes"| release

  subgraph release["Job: release on an Ubuntu runner"]
    r1["Download the artifact"] --> r2["Take release notes from CHANGELOG.md"]
    r2 --> r3["gh release create with the zip and checksums"]
  end
```

## Pipeline design

| Aspect | Choice |
| --- | --- |
| Triggers | Pull requests and pushes to `main` that touch `web/`, the changelog or the workflow. Version tags. Manual runs |
| Release | Only on tags starting with `v`. The tag must equal `v` plus the version in `web/package.json`, otherwise the build fails |
| Permissions | Read-only by default. Only the release job has `contents: write` |
| Dependencies | Only GitHub's own actions (checkout, setup-node, upload and download artifact, Pages) and the `gh` command line. No third-party actions |
| Notes | The release notes are the matching section of `CHANGELOG.md` |
| Integrity | `SHA256SUMS.txt` is published with the zip |
| Check | The full test suite runs before every build, so a failing test stops a deploy or release |

The release steps for a maintainer are in [../development.md](../development.md#releasing).
