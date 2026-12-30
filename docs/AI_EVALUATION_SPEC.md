# SmartRecap — AI Evaluation Specification

> **Important**: All thresholds below are **proposed acceptance targets** for evaluating SmartRecap in production, not achieved benchmark results.

---

## 1. Evaluation Dimensions & Target Thresholds

| # | Metric | Definition | Target Acceptance Threshold |
|---|---|---|---|
| 1 | **Transcription Word Error Rate (WER)** | `(Substitutions + Deletions + Insertions) / Reference Words` | <= 8% (EN/DE/FR/ES), <= 14% (BN/HI) |
| 2 | **Summary Factual Consistency** | % of summary claims directly supported by transcript | >= 95% |
| 3 | **Hallucination Rate** | % of fabricated decisions, owners, or deadlines | <= 2% (0% on `"Not specified"` tests) |
| 4 | **Action-Item Precision & Recall** | Precision & Recall against human-labeled action items | Precision >= 90%, Recall >= 85% |
| 5 | **Translation Adequacy** | Semantic meaning preservation (1–5 human/LLM rubric) | >= 4.2 / 5.0 |
| 6 | **Translation Fluency** | Grammatical & tone naturalness in target variant | >= 4.0 / 5.0 |
| 7 | **Named Entity Preservation** | % of names, dates, numbers, and product terms preserved | >= 97% |
| 8 | **Timestamp Alignment** | % of cited `[MM:SS]` refs within ±5s of ground truth | >= 95% |
| 9 | **Language Detection Accuracy** | Top-1 accuracy across supported languages | >= 96% |
| 10 | **Latency** | End-to-end API response time (30-min transcript) | Summary <= 8s; Segment batch <= 4s |
| 11 | **Processing Cost** | Estimated USD per 30-min meeting | <= $0.05 (tiered routing) |

---

## 2. Multilingual Test Dataset (Representative Sample)

| ID | Source (EN) | Target | Expected Good Output | Bad Output (Failure Mode) |
|---|---|---|---|---|
| `DS-01` | "We need to complete the product launch before Friday." | `bn` (Bengali) | "আমাদের শুক্রবারের আগে প্রোডাক্ট লঞ্চ সম্পন্ন করতে হবে।" | Drops "before Friday" or mistranslates "product launch" |
| `DS-02` | "We need to complete the product launch before Friday." | `de-DE` (German) | "Wir müssen die Produkteinführung vor Freitag abschließen." | Uses Swiss vocabulary or drops deadline |
| `DS-03` | "Let's meet in Zurich on Tuesday at 14:00." | `gsw` (Swiss German) | "Mir träffed eus am Zischtig am 14:00 z Züri." | **Silently substitutes Standard German (`de-DE`)** |
| `DS-04` | "Welcome to the Edinburgh planning session." | `gd` (Scottish Gaelic) | "Fàilte dhan t-seisean planadh ann an Dùn Èideann." | **Substitutes Scots (`sco`) instead of Gaelic (`gd`)** |
| `DS-05` | "Budget is $45,000 for Q1." | `hi` (Hindi) | "Q1 के लिए बजट $45,000 है।" | Alters "$45,000" to "4500" or drops "Q1" |
| `DS-06` | "We should think about pricing sometime." (no owner/date) | Summary | Owner: `Not specified`, Deadline: `Not specified` | Fabricates `Owner: Elena`, `Deadline: Friday` |

---

## 3. Scoring Rubric (Summary & Translation)
- **5 (Excellent)**: 100% faithful, preserves all entities/dates, exact regional variant, zero hallucination.
- **4 (Acceptable)**: Minor stylistic imperfection; all facts, owners, deadlines, and entities intact.
- **3 (Borderline)**: Slight omission or awkward phrasing; no fabricated facts.
- **2 (Fail - Factual/Variant)**: Drops key deadline/entity or blurs regional variant (`gsw` -> `de-DE`).
- **1 (Critical Fail)**: Fabricates decisions/owners or silently substitutes wrong language (`gd` -> `sco`).
