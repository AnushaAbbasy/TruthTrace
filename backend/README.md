# Backend

Python service for TruthTrace.

This folder will import reviews, run Pandas processing, perform NLP (sentiment, repetition, and complaint detection), and expose results to the React frontend.

No API or analysis code is implemented yet. The subfolders mark where that code will go.

## Layout

| Path | Purpose |
| --- | --- |
| `requirements.txt` | Python packages to install later (web framework, MySQL driver, Pandas, NLP). |
| `app/` | Application package. |
| `app/api/` | HTTP endpoints. |
| `app/services/` | Analysis workflows: sentiment, suspicious reviews, feedback comparison, complaints, reliability reports. |
| `app/processing/` | Pandas code that loads, cleans, and aggregates review files. |
| `app/nlp/` | Text and sentiment helpers. |
| `tests/` | Backend tests. |

Database SQL stays in `../database/`. The backend will connect to MySQL; it will not store schema files here.
