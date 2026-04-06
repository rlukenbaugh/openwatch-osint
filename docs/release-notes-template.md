# OpenWatch OSINT {{VERSION}}

## Highlights

- Desktop OSINT command center for public event monitoring, alerting, map exploration, and webcam discovery
- Packaged Electron shell with an embedded Next.js server and seeded SQLite data
- Public GitHub release path for Windows installer distribution

## Desktop Experience

- Windows installer and portable executable
- Embedded server startup logging written to the user data directory
- Public-source adapters with graceful fallback behavior when providers fail

## What To Configure Next

- Add `OPENAI_API_KEY` if you want live OpenAI-backed analyst responses
- Add any optional provider keys required by OHGO, FAA WeatherCams, or ReliefWeb access policy
- Add `CSC_LINK` and `CSC_KEY_PASSWORD` to enable signed Windows releases in GitHub Actions

## Release Assets

- Windows installer
- Portable executable
- Auto-update metadata for future desktop distribution

## Notes

- This `v{{VERSION}}` release was published from `{{REPO_URL}}`
- Current builds may still show Windows SmartScreen warnings until code signing is configured
- Large provider payloads can trigger non-fatal Next.js cache warnings without breaking the app shell
