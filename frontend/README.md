# Ladder

A personal job search CRM for keeping applications, companies, contacts and
follow-ups in one place.

## Run

The frontend expects the backend on `http://localhost:3000` and proxies `/api`
to it through Vite.

```bash
# terminal 1 — backend
cd backend
bun run src/app.ts

# terminal 2 — frontend
cd frontend
bun install
bun run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Data sources

| Data | Source | Notes |
| --- | --- | --- |
| Applications | REST API | `GET/POST/PATCH /applications` |
| Companies | REST API | `GET/POST/PATCH /companies` |
| Contacts | Browser (localStorage) | The API has no contact endpoints |
| Activity history | Browser (localStorage) | Seeded from real applications, then editable |
| Follow-up dates | REST API | Stored on `applications.followUpAt` |
| Completed follow-ups | Browser (localStorage) | API has no follow-up resource |
| Work mode | Browser (localStorage) | Not present in the applications table |
| Application deletion | Browser (localStorage) | API has no delete endpoint |

Statistics on the overview are always derived from the loaded applications, not
hardcoded.

## Backend work still needed

The frontend deliberately works around the current API rather than faking
persistence. These additions would let it move the remaining local data onto the
server:

- `DELETE /applications/:id` and `DELETE /companies/:id`.
- Contacts CRUD, ideally linked to both a company and an application.
- Activity CRUD, with `applicationId` and `occurredAt` fields.
- A follow-up resource (or `followUpAt`, `followUpCompletedAt` and a status field
  on applications), so completion history syncs across devices.
- `location`, `workMode`, `priority` and company `notes` fields, or dedicated
  related tables.
- `GET /dashboard/stats`, or enough aggregate endpoints to avoid loading every
  record for dashboard totals.
- Server-side search, filtering, sorting and pagination for larger datasets.
- CORS configuration if the frontend is served from a different origin than the
  API instead of using the Vite proxy.

## API base URL

By default the app calls `/api`, which Vite rewrites to the backend. To point at
a different host, set `VITE_API_URL` at build time. If you bypass the Vite proxy,
enable CORS on the backend.

## Scripts

```bash
bun run dev
bun run build
bun run typecheck
bun run lint
```
