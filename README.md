# Find Nearby Ambulances and Doctors

A full-stack solution to the JOIN coding challenge: a directory of ambulances and
doctors that can be listed, searched, paginated, and managed (create / edit / delete).

- **Backend**: Node.js + TypeScript + Express, in-memory data store, Jest + Supertest tests
- **Frontend**: React + TypeScript + Vite, styled-components, Jest + React Testing Library

> See [`AI_USAGE.md`](./AI_USAGE.md) for a detailed account of how Claude Code was used
> throughout this assignment.

## Project structure

```
.
├── backend/     # Express + TypeScript API
├── frontend/    # React + TypeScript + Vite SPA
└── README.md
```

## Prerequisites

- Node.js 18+ and npm

## Getting started

Clone the repo, then set up each app in its own terminal.

### 1. Backend

```bash
cd backend
npm install
npm run dev       # starts the API on http://localhost:4000
```

Other useful scripts:

```bash
npm test              # run the Jest test suite
npm run test:coverage # run tests with a coverage report
npm run lint           # lint the codebase
npm run build          # compile TypeScript to dist/
npm start              # run the compiled server (after npm run build)
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev       # starts the app on http://localhost:5173
```

The dev server proxies any request to `/api/*` through to `http://localhost:4000`
(see `frontend/vite.config.ts`), so the backend must be running for the app to load
data. Open http://localhost:5173 in your browser.

Other useful scripts:

```bash
npm test              # run the Jest + React Testing Library suite
npm run test:coverage # run tests with a coverage report
npm run lint           # lint the codebase
npm run build          # type-check and produce a production build in dist/
npm run preview        # preview the production build locally
```

## Seed data

The backend starts with 24 in-memory seed records (12 ambulances, 12 doctors) defined
in `backend/src/data/seed.ts`, so the app has enough data out of the box to exercise
pagination (10 records per page) without any manual setup. Data lives only in memory
and resets whenever the API restarts — there is no database to configure.

## API reference

All endpoints are namespaced under `/api/records`.

| Method | Path                | Description                                              |
| ------ | ------------------- | --------------------------------------------------------- |
| GET    | `/api/records`      | List records. Query params: `page`, `limit`, `type` (`ambulance`\|`doctor`), `search` |
| GET    | `/api/records/:id`  | Get a single record                                        |
| POST   | `/api/records`      | Create a record (`type`, `title`, `description`, `location`, `imageUrl?`) |
| PUT    | `/api/records/:id`  | Update a record (any subset of the above fields)           |
| DELETE | `/api/records/:id`  | Delete a record                                             |

`GET /api/records` returns:

```json
{
  "data": [ /* HealthRecord[] */ ],
  "total": 24,
  "page": 1,
  "limit": 10,
  "totalPages": 3,
  "counts": { "ambulance": 12, "doctor": 12 }
}
```

`counts` always reflects the whole dataset (ignoring the active `type`/`search`
filters), so the UI can show a stable "12 ambulances · 12 doctors" reference
alongside the filtered `total`.

## Product requirements checklist

- [x] Add, edit, update, and delete ambulances and doctors
- [x] See a list of ambulances and doctors
- [x] See the first 10 records by default, with pagination (10 per page)
- [x] See the total count of ambulances and doctors: the filtered result count updates
      per tab, and a standing "X ambulances · Y doctors in total" line (from the API's
      `counts` field) stays visible regardless of which tab is active
- [x] Each record shows title, description, location, and an image when available
      (falls back to an initial-letter placeholder when no image is set)
- [x] Loading state while the list is being fetched
- [x] Error state if the list fails to load, with a retry action
- [x] Empty state when there are no results

### Nice-to-haves included

- Filter tabs for **All / Ambulances / Doctors**
- Server-side `search` query support (title/description/location) — wired up in the
  API and store; not currently exposed as a search box in the UI, so it's a natural
  next addition
- Accessible semantics (roles, `aria-live`, labelled form fields, visible focus states)
- Responsive layout down to mobile widths

## Design notes

The frontend intentionally avoids a generic "AI-app" look: a deep teal (`#0B6E4F`)
signals trust/medical calm, a coral accent (`#E4572E`) is reserved for urgency (the
ambulance tag, the primary "Add record" action) so it keeps meaning rather than
decorating everything, and headings use a serif display face (Newsreader) paired with
Inter for body text/UI, giving the directory a slightly more human, less "dashboard"
feel. See `frontend/src/styles/GlobalStyle.ts` for the token system.

## Architecture notes

- **Backend**: `RecordStore` is a plain class holding an in-memory array, instantiated
  fresh per test so tests never leak state into one another. `createApp()` builds an
  Express app around any store instance (used directly by integration tests with
  Supertest, without binding a real port). Validation is hand-rolled and centralised
  in `routes/records.ts` to keep the store itself free of HTTP concerns.
- **Frontend**: `useRecords` owns all list-fetching state (page, filter, status,
  data) so `RecordsPage` stays a thin composition of presentational components
  (`FilterBar`, `RecordList`, `Pagination`, `RecordForm`, and the loading/error/empty
  states in `StatusStates.tsx`). `recordsApi.ts` is the single place that knows about
  HTTP/fetch, so components and hooks stay easy to test in isolation.

## Testing

Both apps use Jest.

- Backend: unit tests for `RecordStore` (pagination, filtering, CRUD) and integration
  tests for every `/api/records` route using Supertest.
- Frontend: component tests (React Testing Library) for the card, list, pagination,
  filter bar, and form, a unit test for the `useRecords` hook (mocking `fetch`), and
  an integration test for `RecordsPage` covering the loading → success/empty/error →
  retry and delete flows.

## Deploying (optional)

Not deployed for this submission. To deploy: build the backend (`npm run build` in
`backend/`, then `npm start`) behind any Node host, and build the frontend
(`npm run build` in `frontend/`) as a static bundle, pointing it at the deployed API
URL (e.g. via an environment-specific base URL instead of the dev-only Vite proxy).
