<div align="center">

# SmartRecap

### AI Meeting Intelligence & Multilingual Notes Browser Extension

[![Chrome & Edge MV3](https://img.shields.io/badge/Manifest-V3%20(Chrome%20%26%20Edge)-4F46E5?style=for-the-badge&logo=googlechrome&logoColor=white)](docs/TECHNICAL_ARCHITECTURE.md)
[![WXT + React](https://img.shields.io/badge/WXT-React%2018%20%2B%20TypeScript-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB)](extension/package.json)
[![Express Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-10B981?style=for-the-badge&logo=node.js&logoColor=white)](backend/package.json)
[![Tests](https://img.shields.io/badge/Tests-26%20Passing-22C55E?style=for-the-badge)](docs/TESTING.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-6366F1?style=for-the-badge)](LICENSE)

**Capture meeting audio with explicit permission · Transcribe with timestamps · Generate 10-section AI notes · Translate into 12+ languages & regional variants**

[Quick Start](#-quick-start) · [Multilingual Engine](#-multilingual-translation-engine) · [Architecture](#-architecture) · [Documentation](#-documentation) · [Contributing](CONTRIBUTING.md)

</div>

---

## Why SmartRecap?

Most AI meeting assistants force intrusive bots into calls, lock transcripts behind cloud subscriptions, or silently collapse regional languages into generic variants. **SmartRecap** is a **bot-free, local-first** browser extension for **Google Chrome** and **Microsoft Edge** paired with a key-isolated Express AI backend.

| Capability | SmartRecap |
|---|---|
| **Explicit Audio Capture** | Never auto-records. Supports Tab Audio, Microphone, or mixed capture with mandatory consent & live timer |
| **10-Section Structured Notes** | Executive summary, objective, discussion points, takeaways, decisions, editable action items, owners, deadlines, unresolved questions, follow-ups |
| **Zero-Fabrication Guardrail** | Never invents decisions, owners, or deadlines — outputs `"Not specified"` when absent from the transcript |
| **Multilingual Precision** | 12+ languages & regional variants with up to **3 simultaneous target languages**, **5 modes**, and **4 tones** |
| **Local-First Library** | Stored offline in browser **IndexedDB** with search (title, transcript, actions), date/language filters & PDF/MD/TXT export |
| **Zero-Key Demo Mode** | Pre-loaded *"Q1 Product Strategy Discussion [DEMO]"* + live capture simulation work without external API keys |

---

## Multilingual Translation Engine

SmartRecap treats regional languages as first-class citizens and **never silently substitutes** one language for another:

- **Indian**: Bengali (`bn` · বাংলা), Hindi (`hi` · हिन्दी)
- **European**: German (`de-DE` · Deutsch), **Swiss German (`gsw` · Schwiizerdütsch)**, Swiss French (`fr-CH`), Swiss Italian (`it-CH`), **Romansh (`rm` · Rumantsch)**, French (`fr-FR`), Spanish (`es`), **Scottish Gaelic (`gd` · Gàidhlig)**, **Scots (`sco` · Scots)**
- **Default**: English (`en`)

> Swiss German (`gsw`) is never translated as Standard German (`de-DE`), and Scottish Gaelic (`gd`) is never substituted with Scots (`sco`). Languages with limited provider support display clear availability badges and route to your configured fallback provider.

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Chrome / Edge Extension (WXT + React + MV3)"]
        UI["Popup · Side Panel · Dashboard · Options"]
        Cap["AudioCaptureController (Tab / Mic)"]
        IDB[("IndexedDB Meeting Library")]
        CS["Content Scripts (Meet · Teams · Zoom)"]
    end
    subgraph Server["Node.js + Express Backend"]
        API["REST API + Rate Limiter + UsageTracker"]
        Svc["STT · Summary · Translation · Actions · Analysis"]
        Prov["OpenAI · Anthropic · Google Gemini · Demo"]
    end

    Cap --> UI
    CS --> UI
    UI <--> IDB
    UI <-->|"HTTPS / JSON & Multipart Audio"| API
    API --> Svc --> Prov
```

---

## Quick Start

### 1. Start the Backend
```bash
cd backend
cp ../.env.example .env   # Optional: add OPENAI_API_KEY, ANTHROPIC_API_KEY, or GOOGLE_API_KEY
npm install
npm run dev
```
The server starts at **http://localhost:4310** (serving `/api/*` and a web dashboard preview at `/dashboard.html`).

### 2. Build the Extension
```bash
cd extension
npm install
npx wxt prepare
npm run build        # Chrome -> extension/.output/chrome-mv3
npm run build:edge   # Edge   -> extension/.output/edge-mv3
```

### 3. Load in Chrome or Edge
- **Google Chrome**: Open `chrome://extensions` → Enable **Developer mode** → **Load unpacked** → select `extension/.output/chrome-mv3`
- **Microsoft Edge**: Open `edge://extensions` → Enable **Developer mode** → **Load unpacked** → select `extension/.output/edge-mv3`

---

## Running Tests

```bash
npm --prefix backend run test     # 11 backend API & provider tests
npm --prefix extension run test   # 15 extension unit & storage tests
```

---

## Documentation

| Document | Description |
|---|---|
| [PRD.md](docs/PRD.md) | Product requirements, personas, JTBD, user journeys & KPIs |
| [COMPETITIVE_ANALYSIS.md](docs/COMPETITIVE_ANALYSIS.md) | Comparison with Otter.ai, Fireflies.ai, Fathom, Granola & tl;dv |
| [AI_EVALUATION_SPEC.md](docs/AI_EVALUATION_SPEC.md) | 11 AI quality metrics, multilingual dataset, rubrics & targets |
| [TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md) | MV3 extension, audio capture, backend & security architecture |
| [TESTING.md](docs/TESTING.md) | Automated test suites & manual browser QA checklist |
| [ROADMAP.md](docs/ROADMAP.md) | MVP, V1, V2 & Enterprise product roadmap |
| [SECURITY.md](SECURITY.md) | Privacy model, key isolation & vulnerability reporting |

---

## License

Released under the [MIT License](LICENSE).
