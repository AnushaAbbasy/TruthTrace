# TruthTrace

TruthTrace is a product review analysis system. It will import product reviews, analyze sentiment, flag repetitive and suspicious reviews, compare positive and negative feedback, surface common complaints, and generate a product reliability report.

This repository currently contains the project layout only. Application features are not implemented yet.

## Tech stack

| Area | Choice |
| --- | --- |
| Frontend | React |
| Backend | Python |
| Database | MySQL |
| Data processing | Pandas |
| NLP | Python NLP libraries |

## Project structure

```text
TruthTrace/
├── README.md                 Project overview and folder guide
├── .gitignore                Files that should stay out of version control
├── frontend/                 React user interface
├── backend/                  Python API and analysis services
├── nlp-engine/               Sentiment and review-text analysis
├── database/                 MySQL schema, migrations, and seed data
├── data/                     Local review files used by Pandas pipelines
└── docs/                     Design notes and setup guides
```

## Folder and file guide

### Root

- `README.md` — What the project is, how the folders are organized, and where future work belongs.
- `.gitignore` — Ignores virtual environments, `node_modules`, secrets, editor files, and local review datasets.

### `frontend/`

The React application. Pages for uploading reviews, viewing sentiment, and reading reliability reports will live here later.

- `frontend/README.md` — What the frontend is responsible for and how it will talk to the backend.
- `frontend/public/.gitkeep` — Placeholder for static assets (icons, `index.html` once the React app is created).
- `frontend/src/.gitkeep` — Placeholder for React components, pages, and styles.

### `backend/`

The Python service. It will accept review imports, run Pandas processing, call the NLP engine, and return analysis results to the frontend.

- `backend/README.md` — Backend responsibilities and the role of each subfolder.
- `backend/requirements.txt` — Planned Python dependencies. Nothing is installed or implemented yet.
- `backend/app/__init__.py` — Marks `app` as a Python package so later modules can be imported.
- `backend/app/api/` — HTTP routes (import reviews, fetch reports). Empty until the API is built.
- `backend/app/services/` — Business logic: sentiment, suspicious-review checks, complaint summaries, reliability reports.
- `backend/app/processing/` — Pandas pipelines that clean and reshape review data.
- `backend/app/nlp/` — Sentiment and text helpers built with Python NLP libraries.
- `backend/tests/` — Automated tests for the backend, added when features are written.

Each of those packages contains an empty `__init__.py` so Python treats the folder as a package.

### `nlp-engine/`

Text analysis, kept separate from the API. Sentiment, duplicate detection, suspicious patterns, and complaint extraction will live here.

- `nlp-engine/README.md` — What the engine is responsible for. No analysis code yet.

### `database/`

MySQL-related files, kept separate from application code.

- `database/README.md` — How schema, migrations, and seed data will be organized.
- `database/schema/` — The initial table definitions (products, reviews, analysis results).
- `database/migrations/` — Ordered SQL changes applied after the first schema.
- `database/seeds/` — Optional sample rows for local development.

### `data/`

Working files for Pandas. These stay on disk for local runs and are not meant to be committed.

- `data/README.md` — What belongs in `raw/` versus `processed/`.
- `data/raw/.gitkeep` — Drop imported review exports here (CSV or similar).
- `data/processed/.gitkeep` — Cleaned tables produced by the processing pipelines.

### `docs/`

Written documentation that is longer than the root README.

- `docs/README.md` — Index of project documents.
- `docs/architecture.md` — How the frontend, backend, database, and data folders fit together.

## Suggested next steps

1. Create the React app inside `frontend/`.
2. Choose a Python web framework and add real dependencies to `backend/requirements.txt`.
3. Draft the MySQL tables in `database/schema/`.
4. Implement one vertical slice: import reviews, store them, and return a simple sentiment summary.
