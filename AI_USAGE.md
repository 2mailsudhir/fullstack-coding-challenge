# AI Usage Notes

This assignment was completed with Claude (Anthropic) as the primary AI coding
assistant, used in an agentic, file-editing mode equivalent to Claude Code — reading
the assignment brief, planning the architecture, writing files directly to disk, and
iterating section by section rather than pasting snippets into an editor by hand.

## Overall approach

1. **Read the brief first.** Fetched and read the challenge README in full (product
   requirements, tech requirements, "your mission" notes) before writing any code, to
   avoid guessing at requirements.
2. **Planned the architecture before generating files**, roughly:
   - Backend: Express + TypeScript, an in-memory `RecordStore` class (so tests can
     each get a clean instance), a thin HTTP layer for validation/routing, and an
     `app.ts`/`server.ts` split so the Express app is testable with Supertest without
     binding a real port.
   - Frontend: Vite + React + TypeScript, a single `useRecords` hook owning all
     list-fetching state (page, filter, loading/error/success), and small
     presentational components (`RecordCard`, `RecordList`, `Pagination`, `FilterBar`,
     `RecordForm`, `StatusStates`) composed by a `RecordsPage`.
3. **Built backend first, frontend second**, matching the natural dependency order
   (the UI needs an API contract to call).
4. **Wrote tests alongside each piece** rather than as an afterthought: `store.test.ts`
   and `records.test.ts` on the backend; component tests, a hook test, and a
   `RecordsPage` integration test on the frontend.
5. **Wrote this file and the README's architecture/design-notes sections** to explain
   *why* things are structured the way they are, not just *what* was built.

## Where the AI assisted with design/architecture

- Deciding to separate `createApp()` (an Express app factory) from `server.ts`
  (the thing that calls `.listen`), specifically so integration tests can spin up
  an app bound to an isolated in-memory store per test, instead of sharing one global
  store across the whole test run.
- Deciding to keep `RecordStore` a plain class with no HTTP knowledge, and to push all
  request validation into the router layer — this keeps the store trivially unit
  testable and keeps validation error messages close to the HTTP boundary where they
  belong.
- Designing `useRecords` as the single owner of list state (page, type filter, status,
  error) so `RecordsPage` itself has almost no logic — it only wires the hook's output
  to presentational components. This was a deliberate choice to keep components easy
  to unit test in isolation from data-fetching concerns.
- Choosing a design direction (deep teal + coral accent, serif/sans type pairing) that
  reads as clinical-but-warm rather than a generic dashboard look, and reserving the
  accent colour for genuinely urgent/primary actions so it keeps meaning.

## Example prompts / approach used

Representative prompts driving each stage of the work (paraphrased, not verbatim):

- "Read the README at this GitHub URL carefully and summarise the product and tech
  requirements before we start."
- "Set up the backend: Express + TypeScript, an in-memory store, and CRUD routes for
  ambulances/doctors under `/api/records`, with pagination support."
- "Write Jest unit tests for the store covering pagination, filtering by type, and
  each CRUD operation, plus Supertest integration tests for every route including
  validation failures and 404s."
- "Now the frontend: a `useRecords` hook that owns pagination/filter/loading state,
  and components for the list, cards, pagination, filter tabs, and a create/edit
  form modal, covering the loading/error/empty states from the brief."
- "Add component tests for each piece, a test for the hook that mocks `fetch`, and an
  integration test for the full page covering the loading → list/empty/error → retry
  and delete flows."
- "Write the root README and this AI usage file."

## How the output was reviewed, validated, and corrected

- **Requirements traceability**: every checkbox in the original challenge README
  ("add/edit/update/delete", "first 10 records with pagination", "total count",
  "title/description/location/image per record", "loading/error/empty states") was
  cross-checked against the implementation and is listed explicitly in the root
  README's checklist, rather than assumed to be covered.
- **API contract consistency**: the frontend's `types/record.ts` and `api/recordsApi.ts`
  were checked against the backend's `types.ts` and `routes/records.ts` field-by-field
  (`type`, `title`, `description`, `location`, `imageUrl`, pagination shape) so the two
  sides agree without a shared package.
- **Test coverage as a validation tool**: rather than only reading the generated code,
  tests were written to exercise the actual behaviours the brief cares about —
  pagination math (`total`, `totalPages`, page clamping), filter correctness, 400s on
  invalid input, 404s on missing records, and the UI's loading → success/empty/error
  transitions — so mistakes in edge cases (e.g. an empty store, an out-of-range page,
  a failed request) would surface as failing tests rather than being missed by eye.
- **Manual review of generated code**: every file was read after being written to
  check for consistency in naming, that validation messages were reasonable, that
  components didn't duplicate state already owned by the hook, and that styling
  followed the same token system throughout instead of one-off values.
- **Environment constraint disclosed rather than hidden**: the development sandbox
  used for this submission has no outbound network access, which meant `npm install`
  could not be run to execute the test suites and confirm a green run before
  hand-off. This is called out explicitly here so it can be verified independently —
  run `npm install && npm test` in both `backend/` and `frontend/` to confirm.

## What a reviewer should double check

Given the above constraint, the most valuable verification steps for a reviewer are:

```bash
cd backend && npm install && npm test && npm run build
cd frontend && npm install && npm test && npm run build
```

If any test fails or the build errors out, that's a signal of a mistake introduced
during hand-authoring (rather than tooling drift), and worth reporting.
