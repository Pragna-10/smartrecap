# SmartRecap — Product Roadmap

## Phase 1: MVP (Current Release)
- Chrome & Microsoft Edge Manifest V3 extension (WXT + React + TypeScript + Tailwind CSS).
- Explicit user-initiated Tab Audio + Microphone capture with consent & clear recording indicator.
- Express backend with AI provider abstraction (`Demo`, `OpenAI`, `Anthropic`, `Google Gemini`).
- 10-section structured notes with `"Not specified"` anti-hallucination guardrails.
- 12+ languages & regional variants (`gsw`, `fr-CH`, `it-CH`, `rm`, `gd`, `sco`, `bn`, `hi`, etc.) with 5 translation modes and 4 tones.
- IndexedDB local meeting library + PDF/Markdown/TXT export + Demo Mode ("Q1 Product Strategy Discussion").

## Phase 2: V1 (Streaming & Diarization)
- WebSocket streaming speech-to-text for sub-second live captions.
- Improved speaker diarization and optional platform-specific participant name mapping where browser DOM permits.
- Automated AI evaluation harness running `AI_EVALUATION_SPEC.md` test cases in CI.

## Phase 3: V2 (Integrations & Collaboration)
- Optional opt-in sync to Notion, Linear, Slack, and Google Docs.
- Cross-meeting semantic Q&A search over local IndexedDB embeddings.
- Custom vocabulary / glossary management for domain-specific acronyms.

## Phase 4: Enterprise Edition
- Self-hosted / VPC backend deployment with SSO (SAML / OIDC).
- Configurable EU / Swiss data residency routing and compliance audit logs.
- Team-wide shared workspaces, role-based access control, and centralized API quota governance.
