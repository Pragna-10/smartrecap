# SmartRecap — Testing & Quality Assurance

## 1. Automated Test Suites

### Backend Integration & Unit Tests (`backend/tests/api.test.ts`)
- `GET /api/health`: Verifies server health and daily token usage tracker.
- `GET /api/providers/status`: Verifies provider configuration status without leaking API keys.
- `POST /api/summarize`: Validates 400 on empty transcript, 10-section structured output in Demo mode, and 400 `PROVIDER_NOT_CONFIGURED` when unconfigured external providers are requested.
- `POST /api/translate/segments`: Verifies Bengali (`bn`) and Swiss German (`gsw`) translation endpoints and distinct language code handling.

### Extension Unit Tests (`extension/tests/`)
- `languages.test.ts`: Verifies all 12+ required languages, strict separation of `gsw` vs `de-DE` and `gd` vs `sco`, and max-3 simultaneous language cap.
- `exporters.test.ts`: Verifies Markdown, TXT, and translated report generation with demo labeling.
- `storage.test.ts`: Verifies IndexedDB seeding, CRUD persistence, and deletion using `fake-indexeddb`.

### Running Tests
```bash
# Run all tests from repo root
npm run test

# Or individually
npm --prefix backend run test
npm --prefix extension run test
```

## 2. Build Verification
- **Backend TypeScript**: `npm --prefix backend run build`
- **Extension Typecheck**: `npm --prefix extension run typecheck`
- **Chrome MV3 Build**: `npm --prefix extension run build` -> `.output/chrome-mv3`
- **Edge MV3 Build**: `npm --prefix extension run build:edge` -> `.output/edge-mv3`

## 3. Manual Browser QA Checklist
1. **Extension Installation**: Load `.output/chrome-mv3` in `chrome://extensions` and `.output/edge-mv3` in `edge://extensions`.
2. **Permission Rejection**: Click "Start Meeting Capture" with consent unchecked or deny mic/tab permission -> Verify clear error banner and `IDLE`/`ERROR` status (never fake recording).
3. **Start/Pause/Resume/Stop**: Grant permission -> Verify pulsing recording indicator and timer -> Pause/Resume -> Stop & Process -> Verify meeting saved in History.
4. **Manual Transcript Editing**: Edit a segment -> Verify `Edited` badge -> Click `Original` -> Verify original text restored.
5. **Notes & Exports**: Toggle action item completion, edit summary, export `.md`, `.txt`, and `.pdf`.
6. **Multilingual Switching**: Switch between `bn`, `de-DE`, `gsw`, `gd` in Translation Workspace -> Verify availability notices and all 5 translation modes.
7. **Data Deletion**: Delete a meeting in History and test "Delete All Local Meetings" in Privacy & Data Management.
