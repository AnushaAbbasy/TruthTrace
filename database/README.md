# Database

MySQL files for TruthTrace, separate from the Python and React code.

No tables have been defined yet.

## Layout

| Path | Purpose |
| --- | --- |
| `schema/` | First version of the database: `CREATE TABLE` scripts for products, reviews, and analysis results. |
| `migrations/` | Later SQL changes, applied in order (new columns, indexes, and tables). |
| `seeds/` | Optional sample data for local development. Do not put real customer data here. |

The backend will connect to a MySQL database created from these scripts. Connection settings (host, user, password) belong in a local `.env` file at the project root, which is gitignored.
