# SmartRecap — Product Requirements Document (PRD)

## 1. Problem Statement
Modern distributed teams, students, and international organizations conduct hours of online meetings every week across Google Meet, Microsoft Teams, and Zoom. Critical decisions, action items, deadlines, and nuanced discussions are frequently lost or misunderstood—especially when participants collaborate across multiple languages or regional language variants (such as Swiss German vs. Standard German, or Scottish Gaelic vs. Scots). Existing meeting assistants often force intrusive meeting bots into calls, lack regional-variant translation fidelity, or lock meeting history behind cloud subscriptions.

**SmartRecap** solves this with a privacy-first, Chrome and Microsoft Edge browser extension that captures meeting audio only with explicit user permission, converts speech into timestamped transcripts, generates structured 10-section AI notes without fabricating facts, and translates transcripts and notes into 12+ languages and regional variants.

---

## 2. User Personas
1. **Remote Employees**: Need reliable async recaps, searchable history, and clear action items across back-to-back calls.
2. **Students Attending Online Lectures**: Need timestamped lecture transcripts, key takeaways, and native-language translations for study review.
3. **International & Multilingual Teams**: Need side-by-side translated captions and regional language accuracy (e.g., Bengali, Hindi, Swiss French, Swiss German, Romansh).
4. **Product Managers**: Need structured decision logs, unresolved questions, and exportable Markdown/PDF specs.
5. **Founders & Startup Teams**: Need lightweight, bot-free meeting intelligence with controllable AI costs.
6. **Freelancers & Consultants**: Need client-ready meeting summaries and local-first data ownership.
7. **Cross-Language Collaborators**: Need adjustable translation tones (Formal, Conversational, Business Professional, Simple Language).

---

## 3. Jobs to Be Done (JTBD)
- *When I join an online meeting*, I want to capture audio with explicit consent so I can focus on the conversation instead of manual note-taking.
- *When a meeting ends*, I want structured notes (objective, decisions, action items with owners/deadlines, unresolved questions) that never invent facts.
- *When collaborating across languages*, I want to view original and translated text side-by-side in up to 3 languages simultaneously, without regional variants being silently substituted.
- *When revisiting past discussions*, I want to search across titles, transcripts, and action items offline in my browser.

---

## 4. User Journeys
1. **First-Run Onboarding**: Install extension -> View privacy & permission model -> Explore pre-loaded "Q1 Product Strategy Discussion [DEMO]" without API keys.
2. **Live Capture Flow**: Open Popup or Side Panel -> Enter meeting title & languages -> Confirm explicit recording consent -> Start Tab/Mic capture -> Pause/Resume -> Stop & Process -> View Notes & Translations.
3. **Multilingual Review & Export**: Open Dashboard -> Switch between 5 translation modes (Full Transcript, Smart Notes, Live Captions, Side-by-Side, Export) -> Edit transcript/notes/actions -> Export PDF, Markdown, or TXT.

---

## 5. Business Goals
- Achieve fast time-to-value (< 60 seconds from install to exploring Demo Mode).
- Support both Google Chrome and Microsoft Edge via a single WXT Manifest V3 codebase.
- Maintain strict cost transparency with token/cost estimates and configurable AI providers (OpenAI, Anthropic, Google Gemini, Demo).

---

## 6. Functional Requirements
- **FR-1**: Explicit user-initiated audio capture (Tab Audio, Microphone, or mixed) with clear recording indicator and permission error handling.
- **FR-2**: Timestamped speech-to-text transcription with manual inline editing and original text preservation.
- **FR-3**: 10-section structured AI meeting notes (Executive Summary, Objective, Discussion Points, Takeaways, Decisions, Action Items, Responsible Persons, Deadlines, Unresolved Questions, Follow-up Recommendations) using `"Not specified"` when absent.
- **FR-4**: Multilingual translation across 12+ languages/variants (English, Bengali, Hindi, German, Swiss German, Swiss French, Swiss Italian, Romansh, French, Spanish, Scottish Gaelic, Scots) with up to 3 simultaneous languages, 5 modes, and 4 tones.
- **FR-5**: Persistent IndexedDB meeting library with search (title, transcript, actions), filters (date, language), regeneration, and deletion.
- **FR-6**: Export to PDF, Markdown, TXT, and clipboard copy.

---

## 7. Non-Functional Requirements
- **Security**: Zero API keys in frontend extension bundles; all provider keys live in backend `.env`.
- **Privacy**: Local-first IndexedDB storage; configurable data retention days; no automatic recording.
- **Reliability**: Backend request timeouts, exponential-backoff retries, rate limiting, and daily token caps.
- **Accessibility & UX**: Light and dark themes, responsive layout, keyboard-accessible controls.

---

## 8. MVP Scope vs. Future Roadmap
- **MVP**: WXT MV3 extension (Popup, Side Panel, Dashboard, Options), Express AI backend with Demo + OpenAI/Anthropic/Google adapters, 12+ language registry, IndexedDB persistence, PDF/MD/TXT export, Demo Mode.
- **Future**: Real-time WebSocket streaming STT, speaker diarization tuning, team workspaces, calendar sync, enterprise SSO & audit logs.

---

## 9. Success Metrics (Target KPIs)
- Onboarding-to-first-summary completion rate >= 75%.
- Summary factual consistency >= 95% (target; see `AI_EVALUATION_SPEC.md`).
- Zero silent language substitutions for `gsw`, `gd`, `sco`, and `rm`.
- Export success rate >= 99% across Chrome and Edge.

---

## 10. Risks & Dependencies
- **Platform DOM/Audio Changes**: Google Meet, Teams, and Zoom web clients may restrict tab audio or change DOM titles. *Mitigation*: General `tabCapture`/`getDisplayMedia` capture first, platform scripts only as progressive enhancement.
- **Low-Resource Language Quality**: Provider support varies for Romansh (`rm`), Scots (`sco`), Scottish Gaelic (`gd`), and Swiss German (`gsw`). *Mitigation*: Explicit availability badges + configurable fallback provider.
