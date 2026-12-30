# SmartRecap — Technical Architecture

## 1. System Overview
SmartRecap uses a two-tier architecture separating the **Manifest V3 Browser Extension** (local UI, explicit audio capture, IndexedDB persistence) from the **Node.js/Express AI Backend** (API key isolation, provider abstraction, rate limiting, and cost estimation).

```
┌────────────────────────────────────────────────────────────────┐
│               Browser Extension (Chrome & Edge MV3)            │
│  Popup  │  Side Panel  │  Full Dashboard  │  Options           │
│  Content Scripts (Meet / Teams / Zoom)  │  Background Worker   │
│  AudioCaptureController (getDisplayMedia + getUserMedia)       │
│  IndexedDB (Meetings, Transcripts, Notes, Translations)        │
│  chrome.storage.local (Settings, Theme, Provider Selection)    │
└───────────────────────────────┬────────────────────────────────┘
                                │ HTTPS / JSON & Multipart Audio
                                ▼
┌────────────────────────────────────────────────────────────────┐
│                  Node.js + Express Backend                     │
│  Helmet + CORS + Rate Limiter + UsageTracker (Daily Token Cap) │
│  Services: Transcription | Summarization | Translation |       │
│            Action Items  | Analysis                            │
│  AI Provider Registry: OpenAI | Anthropic | Google | Demo      │
└────────────────────────────────────────────────────────────────┘
```

## 2. Extension Permission Model (Least Privilege)
- `storage`: Stores user preferences, theme, and provider selection in `chrome.storage.local`.
- `tabs` & `activeTab`: Reads active tab metadata when the user interacts with SmartRecap.
- `tabCapture` & `offscreen`: Supports browser-tab audio capture in Manifest V3 when explicitly initiated by the user.
- `sidePanel`: Renders the live transcript and translated captions side panel alongside meeting tabs.
- `host_permissions`: Scoped to `http://localhost:4310/*` (local backend) and `meet.google.com`, `teams.microsoft.com`, `*.zoom.us` for optional meeting context detection.

## 3. Audio Capture Pipeline
1. Capture **never** starts automatically.
2. User checks explicit consent and toggles Tab Audio and/or Microphone.
3. `AudioCaptureController` requests `navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })` (discarding video track immediately) and/or `getUserMedia({ audio: true })`.
4. If both are authorized, `AudioContext.createMediaStreamDestination()` mixes them into a single `MediaRecorder` (`audio/webm;codecs=opus`).
5. If a source is denied or lacks audio tracks, SmartRecap surfaces an explicit error/warning and never claims that source is being captured.

## 4. Backend & AI Provider Abstraction
- `AIProvider` interface (`backend/src/providers/base.ts`) defines `transcribeAudio`, `summarizeMeeting`, `extractActionItems`, `translateSegments`, `translateNotes`, and `analyzeTranscript`.
- All calls pass through `withTimeoutAndRetry` (configurable `REQUEST_TIMEOUT_MS` and `MAX_RETRIES`) and `UsageTracker` (`DAILY_TOKEN_LIMIT`).
- **Translation Fallback**: `resolveTranslationProvider` inspects the language's `providerSupport` tier (`full` | `partial` | `fallback_only`) and routes to `FALLBACK_TRANSLATION_PROVIDER` with an explicit warning badge—never silently substituting another language.

## 5. Storage & Data Flow
- **IndexedDB (`smartrecap_db`)**: Stores `MeetingRecord` objects (transcript segments, 10-section `StructuredNotes`, per-language `MeetingTranslation` maps, usage stats).
- **Retention**: `purgeExpiredMeetings(dataRetentionDays)` runs on startup to enforce user-configured retention.

## 6. Security & Deployment
- Secret keys (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY`) reside strictly in backend `.env`.
- Extension is built with `wxt build` (Chrome) and `wxt build -b edge` (Edge).
