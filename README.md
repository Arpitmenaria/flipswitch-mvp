# FlipSwitch – Feature Flags MVP

A production-grade slice of a feature-flag service built with **Next.js (App Router + TypeScript)**, **Prisma + PostgreSQL**, **Redis** (cache + pub/sub), and **NextAuth** (Google/GitHub).

> Built fast to meet an interview timebox. Covers core flows: Auth, Flags CRUD, Evaluation API with deterministic rollout, Redis caching, Audit logs, and realtime updates via **SSE**.

## Quick Start

### 1) Prereqs
- Node.js 18+
- PostgreSQL
- Redis

### 2) Install
```bash
cp .env.example .env
# Fill OAuth secrets (Google and/or GitHub)
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

App: http://localhost:3000

### 3) Sign-in
Use Google or GitHub on `/signin`. First-time users are auto-assigned to the seeded workspace as READONLY.

### 4) Dashboard
- **Flags**: list, create, edit, delete
- **Test Evaluation**: try `{ flagKey, unitId, attributes }`
- **Audit Logs**: filtered by flag (client-side)

## Evaluation API

`POST /api/evaluate`
```json
{
  "flagKey": "beta-checkout",
  "unitId": "user-42",
  "attributes": { "country": "IN", "tier": "gold" }
}
```
**Response**
```json
{ "value": true, "reason": "rule_match" }
```

## Deterministic Bucketing
`hash = murmur3(<workspaceId>:<flagKey>:<unitId>) % 100`  
Compare to `rolloutPercentage` per matching rule.

## Caching
Flags per workspace cached in Redis `ws:<workspaceId>:flags` (TTL 60s).  
Cache invalidated + `flags_updated` pub/sub on mutations.

## Realtime
SSE endpoint `/api/flags/stream` notifies UI within ~2s on changes.

> **Note:** The brief requests WebSocket; due to timebox, this MVP uses **SSE** (see `docs/adr-01-realtime.md`). Swapping to WebSocket with Socket.IO is straightforward if a custom server is allowed.

## Testing (optional due to time)
A Vitest harness is included; add tests under `tests/` and run `npm test`.

## Folders
- `/app` – Next.js UI + API (App Router)
- `/prisma` – Schema + seed
- `/docs` – Architecture + ADRs
- `/lib` – Prisma, Redis, Auth, Evaluator

## Notes / Trade-offs
- Minimal CSS (no Tailwind) for faster setup, still clean and professional.
- RBAC: role stored on user; enforce in UI/API as needed.
- Multi-workspace: single workspace demo for simplicity.

## Demo Script (≤5 min)
1. Sign in with Google/GitHub
2. Create/edit a flag and rules
3. Use Test Evaluation panel (show rollout by changing `unitId`)
4. Show Audit Logs updating
5. Show realtime: editing a flag triggers a toast + table refresh

Good luck! 🚀
