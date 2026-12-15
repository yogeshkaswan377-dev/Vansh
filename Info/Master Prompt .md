# Master Prompt for Distributed Development of Vansh (MERN — ₹0 Free-Tier Production Edition)

I need to build **Vansh** – a family tree web application for Indian families – across multiple AI chat sessions. Each phase must be self-contained with clear deliverables, dependencies, and testing requirements.

## PROJECT NAME: Vansh – "Har peedhi, ek kahani"

## TAGLINE: Every generation, one story

## PROJECT VISION

Vansh is a personal, non-commercial, **100% free-of-cost (₹0 budget, no paid domain, no credit card required)** family tree application that helps Indian families map their relationships and understand "who is who" from their own perspective. User adds family members, and the app automatically calculates the Hindi relationship term for every member (e.g., "Yeh aapko Chacha lagte hain").

**Target audience**: Personal use, max 500 users (friends & family), non-monetary.

---

## TECH STACK (ALL PHASES — 100% FREE TIER, NO CARD REQUIRED)

### Frontend
* **React 18** + **Vite** + **TypeScript** (strict mode)
* **Tailwind CSS** + **shadcn/ui** (component library)
* **ReactFlow** (tree canvas — the ONLY tree library)
* **Zustand** (UI state)
* **TanStack Query** (server state, caching)
* **Framer Motion** (animations)
* **Fuse.js** (client-side fuzzy search)
* **html-to-image** (client-side PNG export)
* **browser-image-compression** (client-side image compression before upload)
* **Zod** (form validation, shared with backend)

### Backend
* **Node.js 20+** + **Express** + **TypeScript** (strict mode)
* **MongoDB Atlas M0** (512MB free forever, replica set supports transactions, no card)
* **Mongoose** (ODM)
* **Zod** (input validation)
* **Better Auth** (authentication, self-hosted)
* **Cloudinary Free Tier** (image storage & auto-optimization — no card, no custom domain needed)
* **Nodemailer + Gmail SMTP (App Password)** (500 emails/day free, works without custom domain; Brevo Free SMTP 300/day as alternative)
* **express-rate-limit** (in-memory — sufficient for single Render instance, no Redis needed)

### Deployment (₹0 Budget)
* **Frontend**: Vercel (Hobby — non-commercial personal use allowed)
* **Backend**: Render (Free Web Service — 750 hrs/month)
* **Database**: MongoDB Atlas M0 (Free)
* **Storage**: Cloudinary (Free)
* **Keep-Alive**: UptimeRobot (Free — pings `/health` every 10–14 mins)
* **Cron & Backups**: GitHub Actions (Free)
* **Error Tracking**: Sentry (Free Developer Tier — no card)
* **Domain**: None required (`vercel.app` + Vercel API Rewrites proxy)

### Development
* **pnpm** (package manager)
* **ESLint** + **Prettier**
* **Vitest** (unit tests)
* **Playwright** (E2E tests)

---

## MONOREPO STRUCTURE (CRITICAL)

```text
vansh/
├── .github/
│   └── workflows/
│       ├── ci.yml                 # Lint, typecheck, unit tests, Playwright E2E
│       ├── daily-validate.yml     # Daily tree integrity validation cron
│       └── weekly-backup.yml      # Weekly MongoDB JSON backup to Artifacts
├── apps/
│   ├── web/                       # React frontend (package name: web)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   │   └── auth-client.ts # Better Auth React client
│   │   │   └── stores/
│   │   ├── tests/
│   │   │   └── e2e/               # Playwright E2E specs
│   │   ├── playwright.config.ts
│   │   ├── vercel.json            # Same-origin API rewrites to Render
│   │   └── package.json
│   └── api/                       # Express backend (package name: api)
│       ├── src/
│       │   ├── controllers/
│       │   ├── services/
│       │   ├── repositories/
│       │   ├── models/
│       │   ├── middleware/
│       │   ├── dtos/
│       │   ├── lib/
│       │   │   ├── auth.ts        # Better Auth config
│       │   │   ├── db.ts          # Mongoose + native MongoDB client
│       │   │   ├── email.ts       # Nodemailer Gmail/Brevo SMTP helper
│       │   │   └── cloudinary.ts  # Cloudinary helper (Phase 3)
│       │   ├── types/
│       │   │   └── express.d.ts   # Global req.user & req.session TS types
│       │   └── index.ts
│       └── package.json
├── packages/
│   ├── relation-engine/           # SHARED (@vansh/relation-engine) — pure TS, zero deps
│   │   ├── src/
│   │   │   ├── graph.ts
│   │   │   ├── bfs.ts
│   │   │   ├── bfs-multi.ts
│   │   │   ├── naming.ts
│   │   │   ├── elder.ts
│   │   │   ├── fallback.ts
│   │   │   └── index.ts
│   │   └── package.json
│   └── shared-types/              # SHARED (@vansh/shared-types) — DTOs & Zod schemas
│       └── src/
├── scripts/
│   └── backup.ts                  # Weekly MongoDB JSON export script
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── README.md
```

### Root `package.json` Scripts (MANDATORY)

```json
{
  "name": "vansh",
  "private": true,
  "scripts": {
    "dev": "pnpm --parallel -r dev",
    "build": "pnpm --filter @vansh/shared-types build && pnpm --filter @vansh/relation-engine build && pnpm --filter web build && pnpm --filter api build",
    "test": "pnpm -r test",
    "lint": "pnpm -r lint",
    "dev:web": "pnpm --filter web dev",
    "dev:api": "pnpm --filter api dev"
  }
}
```

* **Why monorepo**: `@vansh/relation-engine` is shared by both frontend (instant client-side BFS) and backend (validation, tests, X↔Y calculator). Single source of truth — zero drift.

---

## ARCHITECTURE RULES (CRITICAL — ALL PHASES)

### 1. Business Logic Location
* **ALL business logic in `services/`** — never in controllers or routes.
* **ALL data transfer via DTOs** — never expose raw Mongoose documents.
* **Controllers are THIN**: validate request → call service → return response.
* **Repositories**: MANDATORY for `Person` and `Tree`. Never inject Mongoose models into controllers.

### 2. Single Source of Truth for Tree Ownership (NO DUPLICATION)
* `TreeAccess` is the SINGLE source of truth for ownership and roles.
* **Do NOT** store `ownerId` on the `Tree` model.
* When a tree is created, atomically create the `Tree` document AND a `TreeAccess` record with `{ treeId, userId, role: 'owner' }` inside a MongoDB transaction.
* Add a partial unique index on `TreeAccess`: `{ treeId: 1 }` with `partialFilterExpression: { role: 'owner' }` to guarantee at most one owner per tree.

### 3. Relation Engine Rules (THE HEART OF THE APP)
* Lives in `packages/relation-engine/` — pure TypeScript, zero external dependencies.
* **NEVER store derived relations in DB** — only store 3 edge types:
  * `fatherId` (parent edge)
  * `motherId` (parent edge)
  * `spouseIds[]` (spouse edge)
* Siblings, cousins, uncles, in-laws — ALL derived via BFS at runtime.
* Runs client-side in browser (instant) and server-side for tests/validation/API calculator.

### 4. Data Consistency & Transaction Rules (MANDATORY)
* **Bidirectional spouse updates** MUST use MongoDB transactions (`session.withTransaction`): if adding/removing B from A's `spouseIds`, update both A and B atomically. If either fails, rollback both.
* **Person delete** MUST use MongoDB transactions (`session.withTransaction`):
  1. Set `fatherId: null` on any children referencing this person as father.
  2. Set `motherId: null` on any children referencing this person as mother.
  3. Pull this person's `_id` from `spouseIds` of all spouses.
  4. Delete the `Person` document.
  5. Tree remains intact even if it becomes empty (owner can delete the tree separately).
  6. Invite tokens reference `treeId` (not `personId`), so deleting a person never breaks invites.
  7. Frontend: if the deleted person matches `vansh:self:{userId}:{treeId}`, clear that `localStorage` key and re-prompt `"Aap kaun hain?"`.
* **Parent & Spouse Validation Rules** (on EVERY create/update in service layer):
  * `fatherId` must point to a person in the same `treeId` with `gender: 'M'`.
  * `motherId` must point to a person in the same `treeId` with `gender: 'F'`.
  * `fatherId !== motherId` (both parents cannot be the same person).
  * `fatherId !== self._id` and `motherId !== self._id` (no self-parenting).
  * `spouseIds[]` must not contain `self._id`, must not contain duplicates, and all IDs must belong to the same `treeId`.
  * **NO parent cycles**: traverse ancestor chain upwards; reject with `400` if a cycle is detected.

### 5. Don't Over-Engineer
* 500 users, not 500,000. Single Atlas M0 instance, REST API, Zustand, in-memory rate limiter. Keep it simple, free, and fast.

---

## SECURITY & DESIGN RULES (MANDATORY)

### 1. Authentication (Better Auth — Exact Config)
* Better Auth with `mongodbAdapter(db)` where `db` is the native MongoDB driver instance from Mongoose: `mongoose.connection.getClient().db()` (initialize Better Auth after MongoDB connects, or pass a shared `MongoClient` `db` instance).
* Enable Google OAuth + Email/Password.
* Email verification & Password reset callbacks MUST be explicitly wired via Nodemailer SMTP:

```typescript
// apps/api/src/lib/auth.ts (reference structure)
export const createAuth = (db: Db) =>
  betterAuth({
    database: mongodbAdapter(db),
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: [env.CLIENT_ORIGIN],
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendEmail({
          to: user.email,
          subject: "Verify your Vansh account",
          html: `<p>Namaste ${user.name},</p><p>Verify your email: <a href="${url}">Verify Account</a></p>`,
        });
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      sendResetPassword: async ({ user, url }) => {
        await sendEmail({
          to: user.email,
          subject: "Reset your Vansh password",
          html: `<p>Click to reset your password: <a href="${url}">Reset Password</a></p>`,
        });
      },
    },
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },
    },
  });
```

* **Session Middleware Rule (NO manual cookie parsing)**:
  * ALWAYS use `auth.api.getSession({ headers: fromNodeHeaders(req.headers) })` from `better-auth/node`.
  * NEVER manually parse session cookies or JWTs.
  * Mount Better Auth handler **BEFORE** `express.json()`: `app.all('/api/auth/*splat', toNodeHandler(auth))`

```typescript
// apps/api/src/middleware/auth.middleware.ts
import { fromNodeHeaders } from "better-auth/node";

export async function attachUser(req: Request, _res: Response, next: NextFunction) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (session) {
    req.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
    };
    req.session = session.session;
  }
  next();
}
```

* **Express TypeScript Declaration (MANDATORY)**:

```typescript
// apps/api/src/types/express.d.ts
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; name: string };
      session?: { id: string; userId: string; expiresAt: Date };
    }
  }
}

export {};
```

* **Better Auth React Client (MANDATORY — use built-in hooks, do NOT write custom auth hooks)**:

```typescript
// apps/web/src/lib/auth-client.ts
import { createAuthClient } from "better-auth/react";

// Uses same-origin proxy (/api/auth/*) in both Vite dev and Vercel prod
export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : "",
});

// Usage in components:
// const { data: session, isPending } = authClient.useSession();
// await authClient.signIn.email({ email, password });
// await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
// await authClient.signUp.email({ name, email, password });
// await authClient.signOut();
```

### 2. Same-Origin Proxy & Cookie / CORS Strategy (₹0 Custom-Domain-Free Fix)
* Because frontend (`https://vansh.vercel.app`) and backend (`https://vansh-api.onrender.com`) are on different domains on free tiers, sending cookies directly across sites breaks `SameSite=Lax` (especially in Safari & Brave).
* **Mandatory Solution**: Proxy all `/api/*` requests through the frontend origin:
  * **Development** (`apps/web/vite.config.ts`): Vite server proxy `/api` → `http://localhost:4000`.
  * **Production** (`apps/web/vercel.json`):

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://YOUR_RENDER_APP.onrender.com/api/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

  * Set `BETTER_AUTH_URL` to the frontend URL (`http://localhost:5173` in dev, `https://your-app.vercel.app` in prod) so OAuth callbacks and cookies stay strictly same-origin!
  * Cookies stay `HttpOnly: true`, `SameSite: 'lax'`, `Secure: true` in production.
  * Enable `app.set('trust proxy', 1)` in Express (required for Render + Vercel proxy).
* **CORS Checklist**:
  * `CLIENT_ORIGIN` (backend env) must exactly match the frontend origin (no trailing slash).
  * Dev: `CLIENT_ORIGIN=http://localhost:5173`
  * Prod: `CLIENT_ORIGIN=https://your-app.vercel.app`
  * `credentials: true`. NEVER `origin: '*'`.

### 3. Authorization (Ownership / IDOR Protection)
* Every `Person` and `Tree` access verifies `TreeAccess` in the service layer.
* If resource not found OR user has no `TreeAccess` record → return **`404 Not Found`** (NEVER `403`, which leaks existence).
* If user HAS `TreeAccess` (e.g., `viewer`) but tries an unauthorized write/delete action → return **`403 Forbidden`**.

### 4. Input Validation & Sanitization
* Zod schemas for every request body, query param, and URL param before service layer.
* Validate MongoDB ObjectIds strictly (`/^[0-9a-fA-F]{24}$/`).
* Reject invalid input with `400` + field-level errors.
* Never use raw `$where` queries; never use `dangerouslySetInnerHTML`.

### 5. Secrets Management
* `.env` in `.gitignore` (NEVER commit). Commit `.env.example`.
* Required backend env vars:

```env
PORT=4000
NODE_ENV=development
MONGODB_URI=mongodb+srv://...
BETTER_AUTH_SECRET=min-32-char-random-secret
BETTER_AUTH_URL=http://localhost:5173
CLIENT_ORIGIN=http://localhost:5173
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-gmail@gmail.com
SMTP_PASS=your-16-char-gmail-app-password
EMAIL_FROM="Vansh <your-gmail@gmail.com>"
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CRON_SECRET=min-32-char-random-secret
SENTRY_DSN=
```

### 6. Rate Limiting & Logging
* `express-rate-limit`: 10 req/min on `/api/auth/*`, 100 req/min on `/api/v1/*`.
* `pino` structured logger with redaction (`req.headers.cookie`, `req.headers.authorization`, `password`, `token`).
* NEVER log request bodies on `/api/auth/*` or PII (names, DOBs, relationships).

### 7. Health Check & Keep-Alive (Single Endpoint for Render + MongoDB M0)
* `GET /health` MUST ping MongoDB:

```typescript
app.get("/health", async (_req, res) => {
  try {
    await mongoose.connection.db!.admin().ping();
    res.status(200).json({ status: "ok", db: "connected" });
  } catch {
    res.status(503).json({ status: "error", db: "disconnected" });
  }
});
```

* UptimeRobot free monitor pings `/health` every 10–14 minutes → prevents both Render free spin-down AND MongoDB Atlas M0 30-day inactivity pause.

---

## RELATION ENGINE DESIGN (READ BEFORE PHASE 2)

### Edge Types (ONLY these stored in DB)

```text
F = Father (via fatherId)
M = Mother (via motherId)
H = Husband (via spouseIds, gender M)
W = Wife (via spouseIds, gender F)
P = Partner (via spouseIds, gender O)
```

### BFS Projection Fields (`findAllByTreeForGraph`)

```typescript
{ _id: 1, name: 1, gender: 1, dob: 1, fatherId: 1, motherId: 1, spouseIds: 1, isDeceased: 1 }
```

### BFS Algorithm
1. Build adjacency list from `Person[]`.
2. BFS from `selfId` to `targetId` → shortest path as edge array.
3. Multi-path (`findPaths`, `limit = 5`) for consanguinity detection.
4. Path → Hindi naming lookup table (80+ entries) + elder/younger DOB resolution.
5. Fallback description generator if no direct term exists.

### Special Naming Rules
* **Gender `'O'` (Other)**:
  * Use neutral terms where possible: `"Parent's sibling"`, `"Spouse"`, `"Sibling"`, `"Child"`.
  * If no neutral direct term exists, use fallback description (`hasDirectTerm: false`).
  * Do NOT force-fit into M/F Hindi terms.
  * `address` field → use name only with respect: e.g., `"${name} ji"`.
* **`isDeceased` Handling**:
  * Add `"Late "` prefix to `primaryLabel` ONLY when `hasDirectTerm === true` (e.g., `"Late Dada"`, `"Late Chacha"`).
  * When `hasDirectTerm === false` (fallback descriptions like `"Bhabhi ke Papa"`), do NOT add `"Late "` prefix — show the 🕯️ icon only.
* **Elder/Younger Resolution**:
  * `F→B`: compare `target.dob` vs `father.dob` → `Tau` (older) or `Chacha` (younger). Missing DOB → `"Papa ke bhai"` (`confidence: 'low'`).
  * `F→BW`: same comparison → `Tai` or `Chachi`.
  * `H→B`: compare `target.dob` vs `husband.dob` → `Jeth` (older) or `Devar` (younger).

### Response Shape

```typescript
export interface RelationResult {
  primaryLabel: string;           // "Chacha" | "Late Dada"
  primaryPath: string;            // "F→B"
  description: string;            // "Aapke Papa ke chhote bhai"
  address: string;                // "Chacha ji" | "Ramesh ji"
  hasDirectTerm: boolean;         // true
  alternates: RelationResult[];   // consanguinity alternates
  confidence: "high" | "low";     // low if DOB missing for elder/younger
  warnings: string[];             // data anomalies
}
```

### Frontend `localStorage` Keys (Per-User, Per-Tree)
* `vansh:self:{userId}:{treeId}` → `personId` of self in that tree
* `vansh:currentTree:{userId}` → `treeId` of last opened tree
* On tree open: check `vansh:self:{userId}:{treeId}` → if missing (or person deleted), prompt `"Aap kaun hain is tree me?"`.

---

## API DESIGN RULES

### REST Endpoints (all under `/api/v1/`)

```text
GET    /health                                    → DB ping health check (public)
ALL    /api/auth/*splat                           → Better Auth handler (public)

GET    /api/v1/trees                              → list user's trees
POST   /api/v1/trees                              → create tree (+ owner TreeAccess in tx)
GET    /api/v1/trees/:id                          → tree detail (with members)
PATCH  /api/v1/trees/:id                          → update tree metadata (owner/editor)
DELETE /api/v1/trees/:id                          → delete tree (owner only, cascade persons/access/invites in tx)

GET    /api/v1/trees/:id/persons?selfId=xxx       → list persons (validate selfId belongs to tree!)
POST   /api/v1/trees/:id/persons                  → add person (owner/editor)
GET    /api/v1/trees/:id/persons/:pid?selfId=xxx  → person detail
PATCH  /api/v1/trees/:id/persons/:pid             → update person (owner/editor)
DELETE /api/v1/trees/:id/persons/:pid             → delete person (owner only, in tx)

POST   /api/v1/trees/:id/relations/calculate      → Phase 3: X ↔ Y calculator { personAId, personBId }

POST   /api/v1/trees/:id/invites                  → Phase 3: generate invite (owner only)
GET    /api/v1/invites/:token                     → Phase 3: validate invite
POST   /api/v1/invites/:token/accept              → Phase 3: accept invite (adds viewer)

POST   /api/v1/trees/:id/persons/:pid/photo       → Phase 3: upload photo to Cloudinary

POST   /api/v1/cron/validate                      → Phase 3: GitHub Actions daily validation (x-cron-secret header)
```

### Response Format & Status Codes
* **Success**: `{ success: true, data: ... }`
* **Error**: `{ success: false, error: { code: "VALIDATION_ERROR", message: "...", fields?: {...} } }`
* **Status codes**: `200`, `201`, `204`, `400`, `401`, `403`, `404`, `429`, `500`, `503`.

---

## DTO DESIGN RULES (MANDATORY)

```typescript
// PersonCreateDTO
{
  name: string;            // required, 1-100 chars
  gender: 'M' | 'F' | 'O'; // required
  dob?: string;            // ISO date, optional
  fatherId?: string;       // ObjectId, optional
  motherId?: string;       // ObjectId, optional
  spouseIds?: string[];    // ObjectId array, optional
  isDeceased?: boolean;    // default false
  nickname?: string;
  aliases?: string[];      // optional, for fuzzy search
  photoUrl?: string;
}

// PersonUpdateDTO — ALL fields optional (spouseIds = full replacement, never merge)
{
  name?: string;
  gender?: 'M' | 'F' | 'O';
  dob?: string | null;
  fatherId?: string | null;
  motherId?: string | null;
  spouseIds?: string[];
  isDeceased?: boolean;
  nickname?: string | null;
  aliases?: string[];
  photoUrl?: string | null;
}

// TreeCreateDTO
{
  name: string;
  description?: string;
}

// TreeDisplayDTO (role comes from TreeAccess — no ownerId field)
{
  id: string;
  name: string;
  description?: string;
  visibility: 'private' | 'unlisted';
  memberCount: number;
  createdAt: Date;
  updatedAt: Date;
  role: 'owner' | 'editor' | 'viewer';
}
```

---

## PHASE 1: FOUNDATION & AUTHENTICATION

* **Dependencies**: None

### What MUST be built:
1. **Monorepo Setup**: `pnpm-workspace.yaml`, root `package.json` with exact filter scripts above, `tsconfig.base.json` (strict mode, no `any`), empty shells for `@vansh/relation-engine` and `@vansh/shared-types`.
2. **Backend Skeleton (`apps/api`)**:
   * Express + TypeScript (`tsx` dev, `tsc` build), folders `controllers/`, `services/`, `repositories/`, `models/`, `middleware/`, `dtos/`, `lib/`, `types/`.
   * `apps/api/src/types/express.d.ts` global Request augmentation.
   * Startup env validation with Zod (fail fast).
   * `pino` logger with redaction, `helmet`, `cors` (exact `CLIENT_ORIGIN`, `credentials: true`), `trust proxy`, `express-rate-limit` (10/min `/api/auth/*`, 100/min `/api/v1/*`).
   * `GET /health` pinging MongoDB (`mongoose.connection.db.admin().ping()`).
   * Global error handler + graceful shutdown.
3. **Database Setup**:
   * MongoDB Atlas M0 connection with retry logic.
   * Base models: `Tree` (`{ name, description, visibility, createdAt, updatedAt }` — NO `ownerId`) and `TreeAccess` (`{ treeId, userId, role: 'owner' | 'editor' | 'viewer', createdAt }`).
   * Indexes: `TreeAccess.userId`, unique compound `{ treeId: 1, userId: 1 }`, partial unique `{ treeId: 1 }` where `role: 'owner'`.
   * Document Better Auth manual collections (`user`, `session`, `account`, `verification`) if needed.
4. **Better Auth + Email Setup**:
   * `better-auth` with `mongodbAdapter(mongoose.connection.getClient().db())`.
   * Google OAuth + Email/Password + `sendVerificationEmail` + `sendResetPassword` via `apps/api/src/lib/email.ts` (Nodemailer Gmail App Password / Brevo SMTP).
   * Mount `app.all('/api/auth/*splat', toNodeHandler(auth))` before `express.json()`.
   * `attachUser` (using `auth.api.getSession({ headers: fromNodeHeaders(req.headers) })`) and `requireAuth` (`401`).
5. **Frontend Skeleton (`apps/web`)**:
   * Vite + React + TS + Tailwind + shadcn/ui (`button`, `input`, `card`, `dialog`, `form`, `toast`, `dropdown-menu`).
   * Vite dev proxy `/api` → `http://localhost:4000` + `vercel.json` production rewrite template.
   * `apps/web/src/lib/auth-client.ts` using `createAuthClient()` React hooks.
   * Routes: `/`, `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, `/dashboard` (protected).
   * TanStack Query provider, Zustand UI store, Landing page, Auth forms with Zod, Dashboard placeholder.
6. **Project Files**: `.gitignore`, `.env.example`, `README.md`, ESLint, Prettier, `vitest.config.ts`.

### What NOT to build in Phase 1:
* NO `Person` model, NO Tree CRUD endpoints, NO relation engine logic, NO ReactFlow, NO Cloudinary, NO invites, NO export.

### Testing Required (Phase 1):
* Signup, email verification received via SMTP, login, Google OAuth, logout, session persistence across refresh, password reset flow, protected route redirect, `/health` returns `{ status: 'ok', db: 'connected' }`, CORS blocks unauthorized origins, rate limiter returns `429` on 11th auth request/min.

---

## PHASE 2: FAMILY TREE CORE & RELATION ENGINE

* **Dependencies**: Phase 1 complete (`phase-1-complete` tag)

### What MUST be built:
1. **Person Model & Repository**:
   * Fields: `treeId`, `name`, `gender`, `dob`, `fatherId`, `motherId`, `spouseIds`, `isDeceased`, `nickname`, `aliases`, `photoUrl`, timestamps.
   * Indexes: `treeId`, `fatherId`, `motherId`.
   * `findAllByTreeForGraph(treeId)` with exact lean projection `{ _id: 1, name: 1, gender: 1, dob: 1, fatherId: 1, motherId: 1, spouseIds: 1, isDeceased: 1 }`.
2. **Person Service & Tree Service**:
   * Tree creation creates `Tree` + `TreeAccess(role: 'owner')` in a transaction.
   * All parent/spouse validation rules enforced (`fatherId !== motherId`, no self-ref, same `treeId`, gender check, no ancestor cycles, no duplicate `spouseIds`).
   * Bidirectional `spouseIds` updates in MongoDB transaction.
   * Person delete cascade in MongoDB transaction (nullify children's `fatherId`/`motherId`, pull from spouses' `spouseIds`, keep tree even if empty).
   * `GET /api/v1/trees/:treeId/persons?selfId=xxx`: validate `selfId` belongs to `treeId` else return `400 "Invalid selfId for this tree"`.
   * Return `404` for missing tree/person or no `TreeAccess`; `403` for insufficient role (e.g., viewer writing).
3. **Relation Engine (`packages/relation-engine/`)**:
   * Pure TS, zero deps, 100+ Vitest unit tests covering: direct relations, 80+ Hindi naming table entries, elder/younger DOB resolution, missing DOB fallback, gender `'O'` neutral rules, `"Late"` prefix only on `hasDirectTerm === true`, multi-path consanguinity, and fallback descriptions.
4. **Frontend Tree Canvas & UX (`apps/web`)**:
   * ReactFlow generation-wise layout (`useTreeLayout`), `PersonNode`, `CoupleNode` with ♥ edge, golden border on self, 🕯️ icon on deceased.
   * Self selection persisted in `localStorage` under `vansh:self:{userId}:{treeId}` (auto-cleared if self person is deleted).
   * Add/Edit Person modal with Zod + TanStack Query optimistic updates + smart context-menu pre-fill.
   * Side panel showing `primaryLabel`, `description`, `address` (`"Aap 'Chacha ji' bula sakte hain"`), Edit/Delete buttons.
   * Search (`"Rishta Batao"`): `fuse.js` client-side fuzzy search on `name`, `nickname`, `aliases` (`threshold: 0.3`, 300ms debounce).

### What NOT to build in Phase 2:
* NO multi-tree switcher, NO photo upload, NO invites, NO X↔Y calculator modal, NO PNG export, NO PWA.

---

## PHASE 3: ADVANCED FEATURES

* **Dependencies**: Phase 2 complete (`phase-2-complete` tag)

### What MUST be built:
1. **Photo Upload (Cloudinary Free Tier)**:
   * Backend: `POST /api/v1/trees/:id/persons/:pid/photo` (multipart via `multer` memory storage, max 2MB, JPG/PNG/WebP) → uploads to Cloudinary (`vansh/avatars/{treeId}/{personId}`, auto-crop face 400x400, `quality: auto`, `format: webp`) → saves secure HTTPS `photoUrl`.
   * Frontend: `browser-image-compression` (max 500KB) before upload; fallback to colored initials.
2. **Multiple Trees per User**:
   * Dashboard lists all trees via `TreeAccess` with role badge; navbar tree switcher; `vansh:currentTree:{userId}` in `localStorage`.
3. **Relationship Calculator (X ↔ Y)**:
   * Backend: `POST /api/v1/trees/:id/relations/calculate` `{ personAId, personBId }` (validates both belong to `treeId`, runs `relation-engine`).
   * Frontend: `"Do logo ka rishta"` modal (also computable instantly client-side via `relation-engine`).
4. **Secure Link-Only Invites**:
   * `POST /api/v1/trees/:id/invites` (owner only): generates token with `crypto.randomBytes(32).toString('hex')`, stores SHA-256 hash in `invites` collection (expires 7 days), returns raw token once in invite URL (`/invite/:token`).
   * Lookup hashes incoming `:token` before querying DB. Accepts invite → creates `TreeAccess(role: 'viewer')`. Owner can upgrade role to `editor`.
5. **Tree Privacy**: `private` | `unlisted` (default).
6. **PNG Export**: `html-to-image` (`pixelRatio: 2`) exporting full tree canvas as `vansh-{treeName}-{date}.png`.
7. **Timeline View (per person)**: chronological list (birth, marriages, children's births).
8. **Birthday Reminders**: in-app `"Today's Birthdays"` card on Dashboard across user's trees.
9. **Multi-language UI**: `react-i18next` (`en.json`, `hi.json`) toggle in navbar (relation labels remain Hindi).
10. **PWA**: `vite-plugin-pwa`, manifest, offline fallback page, install prompt.
11. **Duplicate Detection (Advisory)**: warns when adding a person with matching `name` + `dob` or `name` + `fatherId` in the same tree.
12. **Daily Validation Cron (GitHub Actions — ₹0)**:
    * `POST /api/v1/cron/validate` protected by `x-cron-secret` header.
    * Triggered daily at 2 AM IST via `.github/workflows/daily-validate.yml`.
    * Checks orphan persons, gender mismatches, spouse asymmetry, parent cycles; emails tree owner via Nodemailer only if issues found.

---

## PHASE 4: POLISH, SECURITY HARDENING, E2E & ₹0 DEPLOYMENT

* **Dependencies**: Phase 3 complete (`phase-3-complete` tag)

### What MUST be built:
1. **UI Polish & Accessibility**: Framer Motion transitions, skeletons, empty states, React error boundaries, toasts, responsive check (375px / 768px / 1024px), ARIA labels, contrast ≥ 4.5:1.
2. **Security Hardening**: `helmet` CSP (allow ReactFlow, `res.cloudinary.com`), HSTS, `X-Frame-Options: DENY`, `Referrer-Policy`, `pnpm audit`, verify all ownership checks return `404` on no-access.
3. **Sentry Integration**: Free Developer tier on frontend + backend.
4. **Playwright E2E Setup**:
   * `apps/web/playwright.config.ts` with `baseURL`, `apps/web/tests/e2e/` folder.
   * GitHub Actions CI (`.github/workflows/ci.yml`) running lint, typecheck, Vitest, and Playwright critical flows: signup → verify → login → create tree → add 3 persons → verify relation labels → X↔Y calculator → invite → export PNG.
5. **₹0 Deployment Config**:
   * **Frontend (Vercel)**: Root Directory `apps/web`, enable *"Include files outside root directory"*, Install Command `cd ../.. && pnpm install --frozen-lockfile`, Build Command `cd ../.. && pnpm --filter @vansh/shared-types build && pnpm --filter @vansh/relation-engine build && pnpm --filter web build`, `vercel.json` rewrites `/api/:path*` → Render URL.
   * **Backend (Render Free)**: Root Directory `.` (repo root!), Build Command `pnpm install --frozen-lockfile && pnpm --filter @vansh/shared-types build && pnpm --filter @vansh/relation-engine build && pnpm --filter api build`, Start Command `node apps/api/dist/index.js`, Health Check Path `/health`.
   * **Keep-Alive (UptimeRobot Free)**: HTTP monitor on `https://YOUR_RENDER_APP.onrender.com/health` every 10–14 minutes (keeps both Render and Atlas M0 awake).
   * **Free Weekly Backups (GitHub Actions)**: `.github/workflows/weekly-backup.yml` runs `scripts/backup.ts` every Sunday using `MONGODB_URI` secret and uploads compressed JSON backup as a 90-day GitHub Actions Artifact (₹0, no external bucket required).
6. **Documentation (`README.md`)**: Complete local setup, Gmail App Password guide, Google OAuth setup, Cloudinary setup, architecture, API docs, deployment, backup/restore, threat model.

---

## COORDINATION PROTOCOL & AI EXPLANATION REQUIREMENT

* Maintain strict **Phase Handoff Template** (completed deliverables, DB collections/indexes, known issues, env vars set, test results, git tag `phase-X-complete`).
* For every major file/component, briefly explain: what it does, why it's designed that way, architecture layer, and security/hosting assumptions.
* Never use deprecated APIs (e.g., use built-in `express.json()`, never `body-parser`).

---


## CRITICAL TECHNICAL GUARDRAILS & OVERRIDES (READ BEFORE EVERY PHASE)

> **Priority Rule:** These 4 rules override any conflicting defaults above and MUST be followed across all phases.

### 1. Express 5 Version Lock (`*splat` Route Compatibility)
- **Problem:** The Better Auth mount syntax `app.all('/api/auth/*splat', toNodeHandler(auth))` is Express v5 syntax. If Express v4 is installed, auth routes will fail to match and crash at runtime.
- **Mandatory Solution:** Explicitly install **Express 5 (`express@^5.1.0` and `@types/express@^5.0.0`)** in `apps/api`. Do NOT install Express v4.

### 2. `TreeAccess.userId` Schema Type (`String`, NOT `ObjectId`)
- **Problem:** Better Auth returns `session.user.id` as a string (not guaranteed to be a 24-char MongoDB ObjectId). Defining `userId` as `Schema.Types.ObjectId` in Mongoose will throw `BSONError` at runtime.
- **Mandatory Solution:** Define `userId` in `TreeAccess` (and any other model referencing a Better Auth user) as `{ type: String, required: true, index: true }`. Use `Schema.Types.ObjectId` strictly for `treeId`, `personId`, `fatherId`, `motherId`, and `spouseIds`.

### 3. Production Proxy Hops (`trust proxy`) & Render Keep-Alive Margin
- **Problem:** In production, requests travel through **2 proxies** (`Browser → Vercel Rewrites → Render → Express`). With `trust proxy: 1`, Express reads Vercel's proxy IP instead of the real user IP, causing `express-rate-limit` to falsely `429`-block all family members simultaneously. Additionally, pinging Render every 14 minutes leaves only a 1-minute buffer before Render's 15-minute free-tier spin-down.
- **Mandatory Solution:**
  - Set `app.set('trust proxy', env.NODE_ENV === 'production' ? 2 : 1)` in Express (overrides `trust proxy: 1`).
  - Configure UptimeRobot free monitor to ping `/health` every **5 minutes** (overrides `10–14 minutes`).

### 4. Monorepo Shared Packages Watch Mode (`pnpm dev`)
- **Problem:** If `@vansh/shared-types` and `@vansh/relation-engine` are only compiled on `pnpm build`, edits made during Phase 2+ will not reflect live in `apps/web` or `apps/api` while running `pnpm dev`.
- **Mandatory Solution:** Add `"dev": "tsc --watch"` to `package.json` in both `packages/shared-types` and `packages/relation-engine` so root `pnpm --parallel -r dev` automatically rebuilds shared packages on every save.

## START IMMEDIATELY WITH PHASE 1

Provide the complete, strict TypeScript code for Phase 1 following all rules above (monorepo setup, `Tree` + `TreeAccess` without `ownerId`, Better Auth with native `Db` adapter + `fromNodeHeaders` session middleware + `express.d.ts`, Nodemailer Gmail SMTP verification/reset callbacks, `/health` DB ping, Vite proxy + `vercel.json`, and Better Auth React hooks). After Phase 1, I will provide handoff data to continue with Phase 2.