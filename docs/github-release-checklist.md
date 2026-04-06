# GitHub Release Checklist

Use this checklist before publishing a new Windows build of OpenWatch OSINT.

## Repository target

- Confirm the intended GitHub owner and repo slug.
- Current publish target in `package.json`: `rlukenbaugh/openwatch-osint`
- If the repo slug changes, update the `build.publish` block before packaging.

## Local verification

- Run `npm install`
- Run `npm run lint`
- Run `npm run dist:win`
- Confirm these files exist in `dist/`:
  - `OpenWatch-OSINT-Setup-<version>-x64.exe`
  - `OpenWatch-OSINT-Portable-<version>-x64.exe`
  - `latest.yml`

## Credentials and signing

- Set `GH_TOKEN`
- Optional but recommended: set `CSC_LINK`
- Optional but recommended: set `CSC_KEY_PASSWORD`
- Confirm `.env` contains any production API keys you intend to ship with the desktop build

## GitHub release publish

- Push the committed code to the target GitHub repo
- Run `npm run publish:win`
- Verify the new GitHub Release contains:
  - Windows installer
  - Portable executable
  - `latest.yml`
  - installer blockmap

## Smoke test

- Install the new setup `.exe` on a Windows machine
- Launch the packaged app and confirm the embedded Next server boots successfully
- Check the startup log under the app user-data directory if the UI does not appear
- Confirm Alerts and Webcams load without a startup error dialog
- Verify provider outages degrade gracefully and do not break the shell

## Release notes

- Summarize desktop packaging status and smoke-test result
- Mention any required API keys for optional integrations
- Call out whether the build is signed or unsigned
