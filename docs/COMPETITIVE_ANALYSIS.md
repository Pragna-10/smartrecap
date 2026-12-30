# SmartRecap — Competitive Analysis

> **Methodology Note**: Verified facts below are grounded in publicly documented 2025–2026 product capabilities and pricing pages. Strategic hypotheses about market gaps and positioning are explicitly marked as **Hypothesis**.

---

## 1. Competitor Comparison Matrix

| Dimension | Otter.ai | Fireflies.ai | Fathom | Granola | tl;dv | **SmartRecap** |
|---|---|---|---|---|---|---|
| **Capture Model** | Cloud bot + Chrome ext + mobile | Cloud meeting bot | Cloud bot (+ Mac beta) | Bot-free desktop app | Cloud bot + desktop app | **Bot-free MV3 browser extension (explicit Tab/Mic)** |
| **Transcription** | Real-time English-first | 100+ languages | Multi-language | ~10+ major languages | 30+ languages | **Provider-abstracted STT (Whisper / Gemini / Demo)** |
| **Summarization** | Automated outline + AI chat | Topic trackers + CRM notes | Instant highlight summaries | Hybrid manual + AI notes | AI meeting summaries + clips | **10-section structured notes ("Not specified" guard)** |
| **Multilingual Translation** | Limited (~12 langs) | Broad (100+ langs) | Paid/team tiers | Major business langs | 30+ langs | **12+ langs & regional variants (`gsw`, `gd`, `sco`, `rm`)** |
| **Action Items** | Basic action list | CRM-synced action items | Highlighted tasks | Template-based notes | Timestamped tasks | **Editable action cards w/ owner, deadline & timestamp** |
| **Integrations** | Zoom, Meet, Teams, Slack | HubSpot, Salesforce, Slack | HubSpot, Salesforce, Close | Calendar + local notes | Slack, Notion, HubSpot | **Browser-native (Meet/Teams/Zoom Web) + BYO Backend** |
| **Pricing (2026)** | Free (300m/mo); Pro $8.33/mo; Biz $19.99/mo | Free (400m cap); Pro $10/mo; Biz $19/mo | Free unlimited; Team $15/mo; Biz $25/mo | 25 free mtgs; Paid $14–$18/mo | Free unlimited rec; Pro ~€18/mo; Biz ~€59/mo | **Open-source / BYO API key + Zero-key Demo Mode** |

---

## 2. Detailed Product Positioning

### Verified Facts
- **Otter.ai**: Strongest in live English transcription and interactive "Otter AI Chat" across past meetings, but free tier is capped at 300 minutes/month (30 min/call) and primarily relies on a visible meeting bot.
- **Fireflies.ai**: Excels in CRM analytics and 100+ language coverage for sales teams, with Pro starting at $10/mo (annual) and Enterprise at $39/mo.
- **Fathom**: Differentiates with unlimited free recordings/transcripts (5 AI summaries/month on free) and instant video clip sharing, primarily bot-based.
- **Granola**: Popularized the **bot-free** workflow on Mac/Windows, blending human-typed notes with system audio AI enhancement, capped at 25 lifetime meetings on the free tier.
- **tl;dv**: Focuses on European GDPR compliance, 30+ languages, and global multi-meeting search, with Pro around €18/month.

### Strategic Hypotheses (SmartRecap)
1. **Hypothesis 1 (Regional Variant Fidelity)**: Existing tools frequently collapse regional languages into dominant national variants (e.g., treating Swiss German as Standard German, or ignoring Scots/Scottish Gaelic/Romansh). SmartRecap's explicit variant registry (`gsw` vs `de-DE`, `gd` vs `sco`) and fallback warnings create a defensible niche for European & Indian multilingual teams.
2. **Hypothesis 2 (Bot-Free + Local-First Trust)**: Many consultants, students, and European teams reject cloud meeting bots and mandatory cloud storage. Storing transcripts in browser IndexedDB while keeping AI keys on a user-controlled Express backend lowers adoption friction.
3. **Hypothesis 3 (Zero-Fabrication Guardrails)**: Competitors occasionally hallucinate action owners or deadlines when meetings are ambiguous. Enforcing `"Not specified"` when evidence is absent builds higher trust for PMs and legal/ops teams.
