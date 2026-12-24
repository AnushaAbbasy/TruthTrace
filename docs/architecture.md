# Architecture

TruthTrace is split so each part can grow without mixing concerns. No feature code exists yet; this describes the intended flow.

```text
Review files (data/raw)
        │
        ▼
Python backend
  ├── processing/   Pandas: clean and aggregate reviews
  ├── nlp/          Sentiment and text signals
  └── services/     Complaints, suspicious reviews, reliability report
        │
        ├── writes and reads ──► MySQL (database/)
        │
        └── HTTP API (app/api) ──► React frontend
```

## Responsibilities

- **Frontend (`frontend/`)** — Screens for import, sentiment, feedback comparison, complaints, and the reliability report. It calls the backend only.
- **Backend (`backend/`)** — All analysis. Pandas handles tables of reviews. NLP libraries score sentiment and help find repeated or suspicious text.
- **Database (`database/`)** — MySQL table definitions and later changes. Stores products, reviews, and saved analysis results.
- **Data (`data/`)** — Files on disk before or after a Pandas run. The database remains the system of record once reviews are imported.
- **Docs (`docs/`)** — Explanations like this one, kept apart from code.

## Planned capabilities (not built)

1. Import product reviews.
2. Run sentiment analysis.
3. Detect repetitive and suspicious reviews.
4. Compare positive and negative feedback.
5. Identify common customer complaints.
6. Generate a product reliability report.
