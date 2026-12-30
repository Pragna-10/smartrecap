# Contributing to SmartRecap

Thank you for considering contributing to **SmartRecap**!

## Development Workflow
1. Fork the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Install dependencies in both `backend/` and `extension/`:
   ```bash
   npm --prefix backend install
   npm --prefix extension install
   npx --prefix extension wxt prepare
   ```
3. Make your changes while preserving:
   - **Zero API keys in frontend bundles** (all provider keys belong in `backend/.env`)
   - **Strict language separation** (`gsw` vs `de-DE`, `gd` vs `sco`)
   - **Zero-fabrication guardrails** (`"Not specified"` when facts are absent)
4. Run all tests and builds before opening a Pull Request:
   ```bash
   npm --prefix backend run test
   npm --prefix backend run build
   npm --prefix extension run test
   npm --prefix extension run typecheck
   npm --prefix extension run build
   npm --prefix extension run build:edge
   ```
