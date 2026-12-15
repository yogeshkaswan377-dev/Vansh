# Vansh — Phase 1 Handoff Report

> **Phase**: Foundation & Authentication
> **Status**: ✅ COMPLETE
> **Date**: 2026-12-15
> **Git Tag**: `phase-1-complete`
> **Next Phase**: Phase 2 — Family Tree Core & Relation Engine

---

## 1. Executive Summary

Phase 1 delivered a fully working authentication foundation for Vansh — a
100% free-tier, non-commercial family tree web application for Indian families.
All 14 core tests passed (health check, signup, email verification, login,
session persistence, password reset, logout, Google OAuth, rate limiting, and
protected route access).

The monorepo is set up with pnpm workspaces, and the shared packages
(`@vansh/shared-types`, `@vansh/relation-engine`) are in watch mode, ready for
Phase 2 implementation.

---

## 2. Deliverables Built

### 2.1 Monorepo Infrastructure
- ✅ pnpm workspace configuration (`pnpm-workspace.yaml`)
- ✅ Root `package.json` with mandatory filter scripts (`dev`, `build`, `test`, `lint`)
- ✅ `tsconfig.base.json` (strict mode, `noUncheckedIndexedAccess`, composite)
- ✅ `.env.example` with all required variables
- ✅ `.gitignore`, `.nvmrc` (Node 20), `.editorconfig`
- ✅ Shared packages: `@vansh/shared-types` (skeleton + watch mode), `@vansh/relation-engine` (skeleton + watch mode)
- ✅ Root `pnpm dev` runs all 4 workspaces in parallel with watch rebuilds

### 2.2 Backend (`apps/api`) — Express 5 + TypeScript (Strict)
- ✅ Express 5 (`^5.1.0`) — required for `*splat` syntax
- ✅ Env validation with Zod (`src/env.ts`) — fails fast on missing/invalid vars
- ✅ MongoDB Atlas M0 connection with retry logic (5 attempts, exponential backoff)
- ✅ Native MongoDB `Db` instance exposed via `getNativeDb()` for Better Auth
- ✅ Better Auth with `mongodbAdapter(db)` — Email/Password + Google OAuth
- ✅ Nodemailer Gmail SMTP with App Password (verification + password reset)
- ✅ `pino` logger with redaction (cookies, auth headers, passwords, tokens)
- ✅ `pino-http` request logging (skips `/health`)
- ✅ `helmet` security headers
- ✅ `cors` with exact `CLIENT_ORIGIN`, `credentials: true`
- ✅ `express-rate-limit`: 10/min on `/api/auth/*`, 100/min on `/api/v1/*`
- ✅ `GET /health` — pings MongoDB (`mongoose.connection.db.admin().ping()`)
- ✅ Better Auth handler mounted BEFORE `express.json()` (critical ordering)
- ✅ `attachUser` middleware using `fromNodeHeaders` (no manual cookie parsing)
- ✅ `requireAuth` middleware for protected routes (returns 401)
- ✅ Global `errorHandler` with `AppError` class + Zod error formatting
- ✅ `express.d.ts` global Request augmentation (`req.user`, `req.session`)
- ✅ `app.set("trust proxy", prod ? 2 : 1)` — Guardrail #3 compliance
- ✅ Graceful shutdown support

### 2.3 Database Models
- ✅ `Tree` model — `{ name, description, visibility, timestamps }` — **NO ownerId** (single source of truth)
- ✅ `TreeAccess` model — `{ treeId: ObjectId, userId: String, role: owner|editor|viewer, createdAt }`
  - **Guardrail #2**: `userId` is `String` (Better Auth user IDs are strings, not ObjectIds)
  - Unique compound index: `{ treeId: 1, userId: 1 }`
  - Partial unique index: `{ treeId: 1 }` where `role: 'owner'` — guarantees at most 1 owner per tree

### 2.4 Frontend (`apps/web`) — React 18 + Vite + Tailwind
- ✅ Vite 6 with dev proxy (`/api` → `http://localhost:4000`)
- ✅ `vercel.json` with production rewrite template (`/api/:path*` → Render URL)
- ✅ Tailwind CSS v3.4 with CSS variables (saffron primary theme)
- ✅ TanStack Query provider (5 min staleTime, 1 retry)
- ✅ Zustand UI store (skeleton)
- ✅ `better-auth/react` client with `useSession`, `signIn`, `signUp`, `signOut`
- ✅ Routes: `/`, `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, `/dashboard` (protected)
- ✅ `ProtectedRoute` component with session check + redirect to `/login`
- ✅ All auth pages functional with error handling
- ✅ Landing page with Vansh branding (`वंश`, "Har peedhi, ek kahani")

### 2.5 Security Features
- ✅ CORS with `credentials: true` (never `origin: '*'`)
- ✅ `HttpOnly`, `SameSite: lax`, `Secure` cookies (in prod)
- ✅ Rate limiting on auth endpoints
- ✅ Input validation (Zod) on env vars
- ✅ Pino log redaction on sensitive fields
- ✅ `helmet` CSP headers
- ✅ Trust proxy set to 2 in production (Vercel + Render = 2 proxy hops)

---

## 3. Database Collections

### Auto-created by Better Auth (via `mongodbAdapter`)
| Collection | Purpose |
|---|---|
| `user` | User accounts (id, name, email, emailVerified, image, timestamps) |
| `session` | Active sessions (id, userId, expiresAt, token, ipAddress, userAgent) |
| `account` | OAuth accounts (Google, email/password) |
| `verification` | Email verification + password reset tokens |

### Created by Mongoose models (empty, ready for Phase 2)
| Collection | Purpose | Indexes |
|---|---|---|
| `trees` | Tree metadata | — (indexed via treeaccesses) |
| `treeaccesses` | Ownership + roles | unique `{treeId, userId}`, partial unique `{treeId}` where `role: 'owner'` |

> **Note**: Better Auth CLI migrate was skipped because the `auth.ts` exports a
> factory function (`createAuth(db)`), which the CLI cannot read. Collections
> auto-create on first access via the `mongodbAdapter`. Unique email at DB
> level is enforced by Better Auth at the application layer.

---

## 4. Verified Test Results

All 14 tests passed in Postman (collection: `vansh-phase1.postman_collection.json`).

### 4.1 Health & Public
| # | Test | Expected | Result |
|---|---|---|---|
| 1 | `GET /health` | `200 { status: "ok", db: "connected" }` | ✅ Pass |
| 2 | `GET /api/auth/ok` | `200 { ok: true }` | ✅ Pass |
| 3 | `GET /api/v1/me` (unauth) | `401 UNAUTHORIZED` | ✅ Pass |

### 4.2 Signup & Verify
| # | Test | Expected | Result |
|---|---|---|---|
| 4 | `POST /api/auth/sign-up/email` | `200` + email sent | ✅ Pass |
| 5 | Email verification (Gmail inbox → link) | User marked verified | ✅ Pass |

### 4.3 Sign In & Session
| # | Test | Expected | Result |
|---|---|---|---|
| 6 | `POST /api/auth/sign-in/email` | `200` + session cookie | ✅ Pass |
| 7 | `GET /api/auth/get-session` | `200` + user | ✅ Pass |
| 8 | `GET /api/v1/me` (auth) | `200` + user data | ✅ Pass |

### 4.4 Password Reset
| # | Test | Expected | Result |
|---|---|---|---|
| 9 | `POST /api/auth/request-password-reset` | `200` + email sent | ✅ Pass |
| 10 | `POST /api/auth/reset-password` | `200` | ✅ Pass |

### 4.5 Sign Out
| # | Test | Expected | Result |
|---|---|---|---|
| 11 | `POST /api/auth/sign-out` | `200` | ✅ Pass |
| 12 | `GET /api/v1/me` (after logout) | `401 UNAUTHORIZED` | ✅ Pass |

### 4.6 Rate Limiting & OAuth
| # | Test | Expected | Result |
|---|---|---|---|
| 13 | 11th `/api/auth/*` request in 1 min | `429 RATE_LIMITED` | ✅ Pass |
| 14 | Google OAuth (browser) | Redirect to `/dashboard` | ✅ Pass |

---

## 5. Environment Variables

### 5.1 Backend (`apps/api/.env`) — All Set ✅
```env
PORT=4000
NODE_ENV=development
MONGODB_URI=mongodb+srv://vanshadmin:<real-password>@<cluster>.mongodb.net/vansh?retryWrites=true&w=majority
BETTER_AUTH_SECRET=<32+ chars, openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:5173
CLIENT_ORIGIN=http://localhost:5173
GOOGLE_CLIENT_ID=<real, ends with .apps.googleusercontent.com>
GOOGLE_CLIENT_SECRET=<real, starts with GOCSPX->
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<real gmail address>
SMTP_PASS=<16-char Gmail App Password, no spaces>
EMAIL_FROM="Vansh <real gmail address>"
CRON_SECRET=<32+ chars, different from BETTER_AUTH_SECRET>
SENTRY_DSN=
```

### 5.2 Frontend (`apps/web/.env`) — Optional
```env
VITE_API_BASE_URL=/api
```
> Not strictly required — Vite dev proxy and Vercel rewrites serve `/api/*` same-origin.

### 5.3 Production (Phase 4) — To Be Set
| Service | Env var changes |
|---|---|
| Render | Same as dev, but `NODE_ENV=production`, `BETTER_AUTH_URL=https://your-app.vercel.app`, `CLIENT_ORIGIN=https://your-app.vercel.app`, `MONGODB_URI` (same Atlas), real `SENTRY_DSN` |
| Vercel | `vercel.json` rewrite: `/api/:path*` → `https://your-render-app.onrender.com/api/:path*` |
| Google Cloud Console | Add prod URIs: `https://your-app.vercel.app` + `https://your-app.vercel.app/api/auth/callback/google` |

---

## 6. Known Non-Blocking Issues

| Issue | Severity | Status | Notes |
|---|---|---|---|
| ESLint 9.39.5 deprecated warning | Low | Ignored | Functional. Upgrade in Phase 4 |
| `better-call@1.4.6` peer dep wants zod v4, we use v3 | Low | Ignored | No functional issues observed across all 14 tests |
| Better Auth CLI migrate skipped | Low | Accepted | Factory function incompatible with CLI. Collections auto-create on first use. DB-level unique email not enforced (app-level only) |
| `pino-pretty` dev dep installed | None | Resolved | Used only in `NODE_ENV=development` |

---

## 7. Critical Guardrails — Compliance Verification

| # | Guardrail | Status | Where Enforced |
|---|---|---|---|
| 1 | Express 5 version lock (`*splat` route syntax) | ✅ Compliant | `apps/api/package.json`: `express@^5.1.0`, `@types/express@^5.0.0` |
| 2 | `TreeAccess.userId` as `String` (not `ObjectId`) | ✅ Compliant | `apps/api/src/models/TreeAccess.ts` — `type: String, required: true, index: true` |
| 3 | `trust proxy: 2` in prod + 5-min UptimeRobot | ✅ Partial | `index.ts`: `trust proxy = prod ? 2 : 1` ✅. UptimeRobot 5-min ping — Phase 4 |
| 4 | Shared packages watch mode (`tsc --watch`) | ✅ Compliant | Both `packages/*/package.json` have `"dev": "tsc --watch"` |

---

## 8. Architecture Notes for Phase 2

### 8.1 Ready-to-Use Middleware
- `attachUser` (`apps/api/src/middleware/auth.middleware.ts`) — already wired on `/api/v1/*` routes. Populates `req.user` and `req.session`. Use `requireAuth` after it.
- `AppError` class (`error.middleware.ts`) — use in service layer: `throw new AppError(404, 'NOT_FOUND', 'Tree not found')`
- `errorHandler` — auto-formats Zod errors, `AppError`, and unknown errors to consistent `{ success: false, error: { code, message, fields? } }` shape

### 8.2 Important Patterns Established
- **Data flow**: Controller (thin) → Service (business logic) → Repository (Mongoose) → DB
- **Ownership checks**: Always verify `TreeAccess` in service layer. Return `404` for no-access (IDOR protection), `403` only for insufficient role.
- **User ID**: Always use `String` (from Better Auth). Only `treeId`, `personId`, `fatherId`, `motherId`, `spouseIds` are `ObjectId`.
- **Transactions**: Use `session.withTransaction` for spouse bidirectionality, person delete cascade, tree delete cascade. **Sequential ops only** inside transactions (no `Promise.all`).
- **Response shape**: Success `{ success: true, data: ... }`; Error `{ success: false, error: { code, message, fields? } }`
- **Status codes**: `200, 201, 204, 400, 401, 403, 404, 429, 500, 503`

### 8.3 Frontend Patterns
- **Auth**: `useSession()` from `@/lib/auth-client` — never write custom auth hooks
- **Data fetching**: TanStack Query with `staleTime: 5 * 60 * 1000` (5 min default)
- **Self-persistence**: `localStorage` keys `vansh:self:{userId}:{treeId}` and `vansh:currentTree:{userId}` (Phase 2)
- **Routing**: React Router v7 with `ProtectedRoute` wrapper
- **Styling**: Tailwind v3 + CSS variables (saffron primary: `hsl(32 95% 44%)`)

---

## 9. Project Structure (Phase 1 Complete)

```text
C:\xampp\htdocs\Vansh\
├── .env.example
├── .gitignore
├── .nvmrc
├── package.json                    # Root with filter scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── PHASE-1-HANDOFF.md              # This file
├── vansh-phase1.postman_collection.json
├── apps/
│   ├── api/
│   │   ├── .env                    # ← real secrets (gitignored)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── vitest.config.ts
│   │   └── src/
│   │       ├── index.ts            # Server entry
│   │       ├── env.ts              # Zod-validated env
│   │       ├── lib/
│   │       │   ├── auth.ts         # Better Auth factory
│   │       │   ├── db.ts           # Mongoose + getNativeDb
│   │       │   ├── email.ts        # Nodemailer SMTP
│   │       │   └── logger.ts       # Pino with redaction
│   │       ├── middleware/
│   │       │   ├── auth.middleware.ts
│   │       │   └── error.middleware.ts
│   │       ├── models/
│   │       │   ├── Tree.ts
│   │       │   └── TreeAccess.ts
│   │       └── types/
│   │           └── express.d.ts
│   └── web/
│       ├── index.html
│       ├── package.json
│       ├── postcss.config.js
│       ├── tailwind.config.ts
│       ├── tsconfig.json
│       ├── vercel.json
│       ├── vite.config.ts
│       └── src/
│           ├── App.tsx
│           ├── main.tsx
│           ├── index.css
│           ├── components/
│           │   └── ProtectedRoute.tsx
│           ├── lib/
│           │   ├── auth-client.ts
│           │   └── utils.ts
│           ├── pages/
│           │   ├── Dashboard.tsx
│           │   ├── ForgotPassword.tsx
│           │   ├── Landing.tsx
│           │   ├── Login.tsx
│           │   ├── ResetPassword.tsx
│           │   ├── Signup.tsx
│           │   └── VerifyEmail.tsx
│           └── stores/
│               └── uiStore.ts
└── packages/
    ├── shared-types/
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/index.ts            # Gender, TreeRole, TreeVisibility
    └── relation-engine/
        ├── package.json
        ├── tsconfig.json
        └── src/index.ts            # RELATION_ENGINE_VERSION placeholder
```

---

## 10. How to Resume Development

### 10.1 Start Dev Servers
```bash
cd C:\xampp\htdocs\Vansh
pnpm dev
```
Expected output:
```text
apps/api dev: ✅ MongoDB connected
apps/api dev: 🚀 API running on http://localhost:4000
apps/web dev: ➜  Local:   http://localhost:5173/
packages/shared-types dev: Found 0 errors. Watching for file changes.
packages/relation-engine dev: Found 0 errors. Watching for file changes.
```

### 10.2 Build All Packages (Production)
```bash
pnpm build
```

### 10.3 Test Collection
- Postman: import `vansh-phase1.postman_collection.json`
- Set variables: `email`, `password`, `name`
- Run requests top-to-bottom

### 10.4 Git Tag (Recommended — do this now)
```bash
git init                                    # if not already
git add .
git commit -m "Phase 1: Foundation & Authentication complete"
git tag phase-1-complete
```

---

## 11. Phase 2 Preview — What's Next

### 11.1 Planned Sub-Phases (Recommended Approach)
- **Phase 2a**: Backend Core
  - `Person` model + repository with lean projection
  - `TreeService` (CRUD with TreeAccess in transaction)
  - `PersonService` (CRUD with all validation rules)
  - REST endpoints: `/api/v1/trees/*` and `/api/v1/trees/:treeId/persons/*`
  - Postman tests for all endpoints
- **Phase 2b**: Relation Engine
  - BFS shortest path algorithm
  - 80+ Hindi naming table (Tau/Chacha, Mausi/Mama, Bhanja/Bhanji, etc.)
  - Elder/younger DOB resolution
  - Gender 'O' neutral terms, 'Late' prefix logic
  - Multi-path consanguinity detection
  - 100+ Vitest unit tests
- **Phase 2c**: Frontend Canvas
  - ReactFlow (`@xyflow/react`) generation-wise layout
  - `PersonNode`, `CoupleNode` (♥ edge), golden border on self, 🕯️ deceased icon
  - Self selection persisted in `localStorage`
  - Add/Edit Person modal (Zod + TanStack Query + optimistic updates)
  - Side panel showing relation label (`"Chacha ji"`, `"Aapke Papa ke chhote bhai"`)
  - Search with Fuse.js (`"Rishta Batao"`)

### 11.2 Backend Endpoints (Phase 2)
```text
GET    /api/v1/trees                              → list user's trees
POST   /api/v1/trees                              → create tree (+ owner TreeAccess in tx)
GET    /api/v1/trees/:id                          → tree detail
PATCH  /api/v1/trees/:id                          → update metadata (owner/editor)
DELETE /api/v1/trees/:id                          → delete tree (owner only, cascade in tx)

GET    /api/v1/trees/:id/persons?selfId=xxx       → list persons (validate selfId)
POST   /api/v1/trees/:id/persons                  → add person (owner/editor)
GET    /api/v1/trees/:id/persons/:pid?selfId=xxx  → person detail
PATCH  /api/v1/trees/:id/persons/:pid             → update person (owner/editor)
DELETE /api/v1/trees/:id/persons/:pid             → delete person (owner only, cascade in tx)
```

### 11.3 Validation Rules (Mandatory in Phase 2)
- `fatherId` must point to a person in the same `treeId` with `gender: 'M'`
- `motherId` must point to a person in the same `treeId` with `gender: 'F'`
- `fatherId !== motherId` (both parents can't be same person)
- No self-parenting (`fatherId !== self._id`, `motherId !== self._id`)
- `spouseIds[]` must not contain `self._id`, no duplicates, all in same `treeId`
- No parent cycles (transitive ancestor check via BFS)
- `spouseIds` bidirectional updates in MongoDB transaction
- Person delete cascade in transaction (nullify children, pull from spouses)
- `selfId` query param validation (must belong to `treeId` else 400)

---

## 12. Risk Register (Carried to Phase 2)

| Risk | Severity | Mitigation |
|---|---|---|
| Render cold-start (15 min inactivity) | High | UptimeRobot 5-min ping (Phase 4) |
| Gmail SMTP 500/day quota | Medium | Monitor; fallback to Brevo (Phase 4) |
| Atlas M0 512MB limit | Low | Weekly backup via GitHub Actions (Phase 4) |
| Transactions timeout on large delete | Low | Sequential ops, batch writes |
| Relation engine naming accuracy | Medium | 100+ unit tests (Phase 2b) |
| Better Auth CLI migrate skip | Low | Collections auto-create; app-level enforcement |
| `better-call` zod v4 peer dep warning | Low | No functional impact observed |

---

## 13. Handoff Checklist

- [x] All Phase 1 deliverables built and tested
- [x] All 14 Postman tests passing
- [x] All 4 critical guardrails verified (or partially for future work)
- [x] Environment variables documented (with placeholders for production)
- [x] Known issues documented
- [x] Project structure documented
- [x] Phase 2 architecture notes ready
- [ ] Git tag `phase-1-complete` created (recommended — do before Phase 2)
- [ ] Postman collection saved to repo (recommended — already in `vansh-phase1.postman_collection.json`)

---

## 14. Sign-Off

**Phase 1 Status**: ✅ **COMPLETE**
**Verified by**: All 14 Postman tests passing
**Ready for Phase 2**: YES

**Handoff completed on**: 2026-12-15

---

*For Phase 2 continuation, provide this document as context.
For any environment issues, refer to sections 5 (Environment) and 10 (Resume).*