# Security & Privacy Policy

## Core Principles
1. **No API Keys in Frontend Bundles**: Secret keys (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY`) are stored strictly in `backend/.env` and never bundled into the Chrome/Edge extension.
2. **Explicit Audio Consent**: SmartRecap never captures microphone or tab audio automatically. Recording requires an explicit user click and consent confirmation.
3. **Local-First Storage**: Meeting transcripts, structured notes, and translations are stored locally in the user's browser (`IndexedDB` and `chrome.storage.local`) with configurable retention days.

## Reporting a Vulnerability
Please do **not** open a public GitHub issue for security vulnerabilities. Report them privately by contacting the maintainer via GitHub or opening a private security advisory in this repository.
