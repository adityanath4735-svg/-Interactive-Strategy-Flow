# Interactive Strategy Flow + File Processing System

Monorepo with:

- `frontend/`: React interactive, scroll-driven strategy flow + “I’m Interested” submission
- `backend/`: Express API including:
  - `POST /api/interest`
  - async file upload + distributed processing via Redis queue + Postgres persistence

## Prereqs

- Node.js 20+
- Docker (recommended) for Postgres + Redis

## Quick start (local)

1) Start infra:

```bash
docker compose up -d
```

2) Install and run backend:

```bash
cd backend
npm install
npm run db:setup
npm run dev
```

3) Install and run frontend:

```bash
cd ../frontend
npm install
npm run dev
```

Frontend dev server runs on `http://localhost:5173` and proxies API calls to `http://localhost:4000`.

## Backend endpoints

- `POST /api/interest`
  - body: `{ name, email, selectedStepId }`
- `POST /api/uploads` (multipart)
  - fields: `file` (PDF/TXT <= 10MB), `name`, `email`
  - returns: `{ jobId }`
- `GET /api/jobs/:jobId` → `{ jobId, status, progress }`
- `GET /api/jobs/:jobId/result` → processed stats when completed

## Project structure

Backend follows:

```text
backend/
├── controllers/
├── routes/
├── services/
├── workers/
├── models/
└── config/
```

