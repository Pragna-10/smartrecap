# SmartRecap — AI Meeting Intelligence & Multilingual Notes

SmartRecap is a privacy-first **Google Chrome** and **Microsoft Edge** browser extension (Manifest V3) paired with a **Node.js + Express** AI backend. It captures meeting audio only with explicit user permission, generates timestamped transcripts and 10-section structured notes, and translates conversations into 12+ languages and regional variants.

---

## Features
- **Explicit Audio Capture**: Tab Audio, Microphone, or mixed capture with mandatory consent, pulsing recording indicator, Pause/Resume/Stop, and permission error handling.
- **10-Section Structured Notes**: Executive summary, objective, discussion points, takeaways, decisions, editable action items (owner, deadline, completion), responsible persons, deadlines, unresolved questions, and follow-up recommendations.
- **Multilingual Translation Engine**: Supports English, Bengali, Hindi, German, Swiss German (`gsw`), Swiss French (`fr-CH`), Swiss Italian (`it-CH`), Romansh (`rm`), French, Spanish, Scottish Gaelic (`gd`), and Scots (`sco`) across 5 modes and 4 tones.
- **Local-First Library**: IndexedDB persistence with search (title, transcript, action items), date/language filters, and PDF/Markdown/TXT exports.
- **Zero-Key Demo Mode**: Pre-loaded *"Q1 Product Strategy Discussion [DEMO]"* lets you test every screen without configuring external API keys.

---

## Quick Start

### 1. Configure & Run Backend
```bash
cd backend
cp ../.env.example .env   # Optional: add OPENAI_API_KEY, ANTHROPIC_API_KEY, or GOOGLE_API_KEY
npm install
npm run dev
```
The backend starts on `http://localhost:4310` and defaults to `demo` providers if no API keys are set.

### 2. Build the Browser Extension
```bash
cd extension
npm install
npx wxt prepare
npm run build        # Chrome build -> extension/.output/chrome-mv3
npm run build:edge   # Edge build   -> extension/.output/edge-mv3
```

### 3. Install in Google Chrome
1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select `extension/.output/chrome-mv3`.

### 4. Install in Microsoft Edge
1. Open `edge://extensions` in Microsoft Edge.
2. Enable **Developer mode** (left sidebar).
3. Click **Load unpacked** and select `extension/.output/edge-mv3`.

---

## Running Tests
```bash
# Backend tests
npm --prefix backend run test

# Extension tests
npm --prefix extension run test
```

## Documentation
- [Product Requirements Document](docs/PRD.md)
- [Competitive Analysis](docs/COMPETITIVE_ANALYSIS.md)
- [AI Evaluation Specification](docs/AI_EVALUATION_SPEC.md)
- [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Testing & QA](docs/TESTING.md)
- [Product Roadmap](docs/ROADMAP.md)
