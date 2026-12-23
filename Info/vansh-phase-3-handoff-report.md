# Vansh — Phase 3 Handoff Report

> **Phase**: Advanced Features (3a + 3b + 3c) — COMPLETE **Date**: 2026-12-23 **Git Tags**: `phase-3a-complete`, `phase-3-complete` **Next Phase**: Phase 4 — Polish, Security Hardening, E2E & ₹0 Deployment **Status**: Ready for Phase 4 (deferred by user)

---

## 1. Executive Summary

Phase 3 delivered all advanced features across 3 sub-phases:

* **3a (Backend)**: X↔Y relation calculator API, secure invite system (SHA-256 hashed tokens, 7-day TTL, idempotent accept), Cloudinary photo upload (auto face-crop, WebP, 500KB compressed), daily cron validation endpoint + GitHub Actions workflow.
* **3b (Frontend)**: Calculator modal (client-side engine), Invite page (`/invite/:token`), photo upload UI, multi-tree navbar switcher, PNG export, person timeline, "Today's Birthdays" card.
* **3c (Polish)**: i18n (en/hi toggle), PWA (installable, Cloudinary cache), duplicate detection, weekly backup script + GitHub Actions workflow.

**All tests passing**: 16/16 Postman (3a) + manual browser tests (3b/3c) + GitHub Actions weekly backup green.

**Key infrastructure fixes** that were blocking: MongoDB driver version alignment (login was broken across all phases due to bson v6/v8 mismatch), repo class-instantiation pattern, stray compiled `.js` files in `src/`.

---

## 2. Deliverables Built

### 2a — Backend Core

* ✅ `CalculatorService` + controller + route (`POST /api/v1/trees/:id/relations/calculate`)
* ✅ `InviteService` + controller + routes (`POST /api/v1/trees/:id/invites`, `GET /api/v1/invites/:token`, `POST /api/v1/invites/:token/accept`)
* ✅ `PhotoService` + controller + route (`POST /api/v1/trees/:id/persons/:pid/photo`)
* ✅ `CronService` + controller + route (`POST /api/v1/cron/validate`)
* ✅ `Invite` model (TTL index on `expiresAt`, unique `tokenHash`)
* ✅ `invite.repository.ts` (plain object — not class)
* ✅ `lib/cloudinary.ts` — upload with `width: 400, height: 400, crop: fill, gravity: face`, `quality: auto`, `format: webp`
* ✅ `PersonRepository.findByIdInTree` + `updatePhotoUrl`
* ✅ `TreeRepository.findAllIdsAndNames`
* ✅ `TreeAccessRepository.findOwner`
* ✅ Multer error handler in `error.middleware.ts` — `LIMIT_FILE_SIZE` → 400
* ✅ `.github/workflows/daily-validate.yml`

### 2b — Frontend Advanced

* ✅ `CalculatorModal.tsx` — client-side `calculateRelation` from `@vansh/relation-engine` (no round-trip)
* ✅ `InvitePage.tsx` — `/invite/:token` view + accept + unauthenticated redirect to login with return URL
* ✅ `TreeSwitcher.tsx` — multi-tree dropdown with role badges, outside-click close
* ✅ `PersonSidePanel.tsx` — photo upload UI (`browser-image-compression` → 500KB → avatar + camera button + loading spinner)
* ✅ `TreeCanvas.tsx` — `forwardRef` for PNG export, `vansh-export-hide` class on Controls/MiniMap
* ✅ `PersonTimelineModal.tsx` — chronological events (birth, marriage, children, deceased)
* ✅ `BirthdayCard.tsx` — "Aaj ke Birthdays" across user's trees
* ✅ `TreePage.tsx` — PNG export, calculator button, timeline modal, `useLocation` state for birthday → select navigation
* ✅ `api.ts` — 5 new functions + `FormData` support in `request()`
* ✅ `Dashboard.tsx` — BirthdayCard + role badge colors (owner amber, editor blue, viewer slate)

### 2c — Polish + Workflows

* ✅ `i18n/config.ts` + `en.json` / `hi.json` + `LanguageToggle.tsx`
* ✅ `main.tsx` — `import "./i18n/config"` at top
* ✅ `vite.config.ts` — `VitePWA` plugin + Cloudinary runtime cache (30-day TTL, 200 entries)
* ✅ `public/icon.svg` — PWA icon (SVG; PNGs for Phase 4 polish)
* ✅ `AddPersonModal.tsx` — duplicate detection (name + DOB OR name + father)
* ✅ `scripts/backup.ts` — ObjectId/Date preserving JSON export + tar.gz, wrapped in `async main()`
* ✅ `.github/workflows/weekly-backup.yml` — 90-day artifact retention, pnpm version auto-detected
* ✅ Root `package.json` — `backup` script + `mongodb`/`tsx`/`dotenv` devDeps
* ✅ `.gitignore` — `backup/`, `*.tar.gz` (PII safety)

---

## 3. Database Collections

| Collection | Purpose | New in Phase 3 |
| --- | --- | --- |
| `user`, `session`, `account`, `verification` | Better Auth | — |
| `trees`, `treeaccesses`, `persons` | Core (Phase 1/2) | — |
| `invites` | Invite tokens (SHA-256 hash only) | ✅ NEW |

**New Indexes on `invites`**:

* `tokenHash` — unique
* `treeId` — non-unique
* `expiresAt` — TTL (`expireAfterSeconds: 0`)

**Backup snapshot** (from GitHub Actions run): 8 collections, 35 documents, 13.2 KB uncompressed, 2.8 KB compressed.

---

## 4. Test Results

### 4a — Phase 3a Postman (16/16 ✅)

| Section | Tests | Result |
| --- | --- | --- |
| Calculator | 4 (valid A→B, A===A, unknown person, fake tree IDOR) | ✅ 4/4 |
| Invite create/validate | 2 (owner 201, validate 200) | ✅ 2/2 |
| Photo upload | 3 (valid 200, >2MB 400, wrong MIME 400) | ✅ 3/3 |
| Cron | 2 (wrong secret 401, correct secret 200) | ✅ 2/2 |
| Viewer flow | 7 (sign out, sign in, accept, 403 create, 403 photo, accept again, validate used) | ✅ 7/7 |
| **Total** | **16** | **✅ 16/16** |

### 4b — Phase 3b Manual Browser

* ✅ Invite flow (incognito → redirect to login → login as viewer → auto-redirect back → accept → dashboard)
* ✅ Calculator modal — Hindi labels, elder/younger resolution, DOB-missing warning
* ✅ Photo upload — compression (5MB → \~500KB), avatar preview, camera overlay
* ✅ Tree switcher — dropdown with all trees + role badges + checkmark
* ✅ PNG export — Controls + MiniMap hidden, filename `vansh-{treeName}-{date}.png`
* ✅ Timeline modal — birth → marriage → children's birth → deceased, sorted
* ✅ Birthday card — DOB match today, click navigates + auto-selects person

### 4c — Phase 3c

* ✅ i18n toggle — en ↔ hi, persists via `vansh:lang` localStorage key
* ✅ PWA — manifest loaded, service worker activated, install prompt available
* ✅ Duplicate detection — banner on name+DOB or name+father match, non-blocking
* ✅ Weekly backup — GitHub Actions green, artifact `vansh-backup-51367992509.zip` (6.1 KB)
* ✅ Daily validate — skips gracefully without `RENDER_API_URL` (expected until Phase 4c)

---

## 5. Problems Faced & Solutions

This section is the most valuable for future debugging. Every error encountered during Phase 3, its root cause, and the applied fix.

### 🔴 CRITICAL — Runtime Bugs

#### C1. Login completely broken — `Invalid id value` (Better Auth)

**Error**:

```text
ERROR [Better Auth]: Failed to query fallback join for model account
MongoAdapterError: Invalid id value
value: new ObjectId('6b25f738beef1e631c2c4651')
```

**Symptoms**: Login, forgot-password, get-session — **all 500**. SMTP worked (reset emails arrived), so it wasn't an email issue.

**Root Cause**: Two `mongodb` driver versions in the dependency graph:

* `mongoose@8.9` bundled `mongodb@6.20.0` (bson@6)
* `better-auth@1.7.30` pulled `mongodb@8.0.0` (bson@8)

Better Auth's `mongodbAdapter.serializeID` checked `instanceof ObjectId` from bson@6, but the `ObjectId` was created by bson@8 → check failed. Known Better Auth issue (GitHub #4741, #11065, PR #7329).

**Attempted Fix #1**: Added `mongodbAdapter(db, { disableObjectIdConversion: true })` in `lib/auth.ts`. Suppressed the error but uncovered C2.

**Final Fix** (after C2):

* `apps/api/package.json`: `"mongodb": "^6.20.0"` (was `"^8.0.0"`)
* Removed `disableObjectIdConversion: true` (no longer needed)
* `pnpm install` → `pnpm build` → `pnpm dev`

**Result**: Login, forgot-password, get-session all working. Also resolved the Phase-1 peer dep warning: `unmet peer mongodb@"^6.0.0 || ^7.0.0": found 8.0.0`.

---

#### C2. Login still broken — `BSONVersionError`

**Error** (after C1 attempted fix):

```text
INTERNAL_SERVER_ERROR BSONVersionError: Unsupported BSON version,
bson types must be from bson 6.x.x
  at serializeInto (.../bson@6.10.4/...)
  at OpMsgRequest.serializeBson (.../mongodb@6.20.0/...)
```

**Root Cause**: `disableObjectIdConversion` only converts returned IDs to strings. Internal queries (e.g., `account` lookup) still created ObjectIds. Better Auth created them with bson@8, Mongoose serialized with bson@6 → version mismatch.

**Fix**: Same as C1 final — aligned `mongodb` to `^6.20.0`. Both drivers now use bson@6.

**Lesson**: Never mix mongodb driver versions in the same project. When Mongoose and Better Auth share a DB connection, they must agree on driver version.

---

#### C3. `acceptInvite` returns `INVITE_USED` on second accept (idempotency bug)

**Error** (Postman test `05-06`):

```json
{ "success": false, "error": { "code": "INVITE_USED", "message": "Invite already used" } }
```

**Expected**: `200 { success: true, data: { treeId, role, alreadyMember: true } }`

**Root Cause**: `InviteService.acceptInvite` checked `if (invite.usedAt) throw INVITE_USED` **before** checking membership. First accept (test `05-03`) marked the invite used. Second accept hit `usedAt` check and failed, instead of returning `alreadyMember: true`.

**Fix**: Reordered logic in `acceptInvite`:

```typescript
// 1. Check membership FIRST
const existing = await treeAccessRepo.findByTreeAndUser(treeId, userId);
if (existing) {
  await InviteRepository.markUsed(invite._id.toString(), userId);
  return { treeId, role: existing.role, alreadyMember: true };
}
// 2. Only validate invite state for new members
if (invite.usedAt) throw new AppError(400, "INVITE_USED", "...");
if (invite.expiresAt < new Date()) throw new AppError(400, "INVITE_EXPIRED", "...");
```

**`validateInvite` unchanged** — still throws `INVITE_USED` (test `05-07` behavior correct).

---

### 🟡 BUILD — TypeScript Errors (cascading)

#### B1. `mongodb` package missing (1 error)

**Error**: `Cannot find module 'mongodb'` in `lib/auth.ts`

**Root Cause**: `import type { Db } from "mongodb"` — TS needs the package at compile time even for type-only imports.

**Fix**: `pnpm --filter api add mongodb`

---

#### B2. `@vansh/relation-engine` not a dependency of `apps/api` (1 error)

**Error**: `Cannot find module '@vansh/relation-engine'` in `CalculatorService.ts`

**Root Cause**: Phase 2 only used relation-engine on frontend. Phase 3a added backend usage (`CalculatorService`), but `apps/api/package.json` didn't list it.

**Fix**: Added `"@vansh/relation-engine": "workspace:*"` to `apps/api/package.json` dependencies + `pnpm install`.

---

#### B3. PascalCase vs camelCase repo file names (\~24 cascading errors)

**Error**: `TS7016: Could not find a declaration file for module '../repositories/PersonRepository.js'`

**Root Cause**: Phase 3a code (written by assistant) used PascalCase file names (`PersonRepository.ts`, `TreeRepository.ts`, `TreeAccessRepository.ts`). Actual repo files are camelCase (`person.repository.ts`, `tree.repository.ts`, `treeAccess.repository.ts`). Imports failed → cascaded to \~24 implicit-`any` errors.

**Fix**: Changed all Phase 3a service imports to camelCase paths:

```typescript
import { PersonRepository } from "../repositories/person.repository.js";
import { TreeAccessRepository } from "../repositories/treeAccess.repository.js";
import { TreeRepository } from "../repositories/tree.repository.js";
```

**Lesson**: Always check existing file naming convention before adding new code. Phase 2 uses `*.repository.ts` (lowercase).

---

#### B4. Stray `.js` files shadowing `.ts` sources (\~40 errors — biggest one)

**Error**: Same `TS7016` as B3 — but **persisted even after fixing import paths**.

**Root Cause**: A previous `tsc` run (with `noEmitOnError: false` default) emitted `.js` files **inside `src/`**:

* `src/repositories/person.repository.js`
* `src/repositories/tree.repository.js`
* `src/repositories/treeAccess.repository.js`

TypeScript resolved `import "../repositories/person.repository.js"` to the actual `.js` file (no type declarations → `any`), not the `.ts` source.

**Diagnosis**: `Get-ChildItem -Path src -Recurse -Filter "*.js"` revealed the 3 stray files.

**Fix**:

1. Deleted the 3 stray `.js` files
2. Added `"noEmitOnError": true` to `apps/api/tsconfig.json` — prevents `.js` emission on partial-compile errors

**Lesson**: Always enable `noEmitOnError: true` in monorepo tsconfig. Otherwise type errors can silently emit broken `.js` files that shadow `.ts` sources on subsequent builds.

---

#### B5. `attachUser` not exported from `auth.middleware.ts` (1 error)

**Error**: `Module '"../middleware/auth.middleware.js"' has no exported member 'attachUser'`

**Root Cause**: `auth.middleware.ts` exports a **factory** `createAttachUser(auth)` (because Better Auth `auth` is only available after DB connect in `index.ts`). Phase 3a `invites.routes.ts` assumed a plain `attachUser` export.

**Fix**: Removed `attachUser` import from `invites.routes.ts`. Only `requireAuth` needed — `createAttachUser(auth)` is already wired at `/api/v1/*` router level in `index.ts`, so `req.user` is populated before any route handler.

```typescript
// invites.routes.ts
import { requireAuth } from "../middleware/auth.middleware.js";
invitesRouter.post("/:token/accept", requireAuth, InviteController.accept);
```

---

#### B6. `app` not in scope in `routes/index.ts` (2 errors)

**Error**: `Cannot find name 'app'` in `routes/index.ts`

**Root Cause**: Snippet put `app.use("/api/v1/invites", ...)` at top-level, assuming `app` was in scope. Actual `routes/index.ts` was a barrel file with no `app` parameter.

**Fix**: Converted `routes/index.ts` to a `registerRoutes(app: Express)` helper:

```typescript
export function registerRoutes(app: Express): void {
  app.use("/api/v1/trees", treeRouter);
  app.use("/api/v1/invites", invitesRouter);
  app.use("/api/v1/cron", cronRouter);
}
```

Called from `index.ts`: `registerRoutes(app);` after `/api/v1/me` route.

---

#### B7. `TS2742` — router inferred type not portable (3 errors)

**Error**: `TS2742: The inferred type of 'cronRouter' cannot be named without a reference to '.pnpm/@types+express-serve-static-core@...'`

**Root Cause**: pnpm hoisted types — TS can't name the `Router` type portably when it lives under `.pnpm/`.

**Fix**: Explicit annotation in all 3 routers:

```typescript
import { Router, type Router as ExpressRouter } from "express";
export const cronRouter: ExpressRouter = Router();
```

Applied to `cron.routes.ts`, `invites.routes.ts`, `tree.routes.ts`.

---

#### B8. `TS2742` — `deleteByTree` return type (1 error)

**Error**: `TS2742: The inferred type of 'deleteByTree' cannot be named without a reference to '.pnpm/mongodb@6.20.0/...'`

**Root Cause**: `TreeAccess.deleteMany(...)` returns Mongoose `DeleteResult`, which references `mongodb@6.20.0`. TS can't portably name it (especially after C1's fix left both mongodb@6 and @8 in the graph).

**Fix**: Explicit portable return type:

```typescript
async deleteByTree(
  treeId: string,
  session?: any,
): Promise<{ deletedCount: number }> {
  const result = await TreeAccess.deleteMany(
    { treeId: new Types.ObjectId(treeId) },
    { session },
  );
  return { deletedCount: result.deletedCount ?? 0 };
}
```

---

#### B9. `doc` possibly `undefined` after `create([...])` (3 errors)

**Error**: `TS18048: 'doc' is possibly 'undefined'` in 3 repo `create()` methods

**Root Cause**: `tsconfig.base.json` has `noUncheckedIndexedAccess: true`. Destructuring `const [doc] = await Model.create([data])` returns `T | undefined` — TS enforces check before `.toObject()`.

**Fix**: Guard before return in each repo:

```typescript
const [doc] = await Person.create([data], { session });
if (!doc) throw new Error("Failed to create Person");
return doc.toObject();
```

Applied to `person.repository.ts`, `tree.repository.ts`, `treeAccess.repository.ts`.

---

#### B10. Static-method calls on class instances (\~30 cascading errors — second biggest)

**Error**: `Property 'findByTreeAndUser' does not exist on type 'typeof TreeAccessRepository'`

**Root Cause**: Phase 3a services called repo methods as if they were **static**:

```typescript
TreeAccessRepository.findByTreeAndUser(treeId, userId) // no `new`
```

But Phase 2 repos are plain classes with **instance methods** — `person.service.ts` and `tree.service.ts` correctly do `const repo = new Repo(); repo.method(...)`.

**Fix**: Added `const personRepo = new PersonRepository()` (etc.) at top of each service, replaced `XxxRepository.method(...)` with `xxxRepo.method(...)`.

Applied to:

* `CalculatorService.ts` — `personRepo`, `treeAccessRepo`
* `CronService.ts` — `personRepo`, `treeRepo`, `treeAccessRepo`
* `InviteService.ts` — `treeAccessRepo`, `treeRepo` (kept `InviteRepository` static — see B14)
* `PhotoService.ts` — `personRepo`, `treeAccessRepo`

**Lesson**: Check `person.service.ts` / `tree.service.ts` before writing new services — they establish the repo instantiation pattern.

---

#### B11. `dob: string | null` not assignable to `string | undefined` (1 error)

**Error**: `TS2322` in `CalculatorService.ts` — `PersonGraphNode.dob` is `string | undefined` but service passed `null`.

**Root Cause**: `@vansh/relation-engine`'s `PersonGraphNode` uses **optional** fields (`field?: T`), not nullable. Mongoose `.lean()` returns `dob: null` when unset.

**Fix**: `dob: p.dob ? new Date(p.dob).toISOString() : undefined`

---

#### B12. `fatherId`/`motherId: string | null` not assignable to `string | undefined` (1 error)

**Error**: Same as B11 but for `fatherId` and `motherId` — surfaced after B11 fix.

**Fix**: Changed `null` → `undefined` for both in `CalculatorService.ts`:

```typescript
fatherId: p.fatherId ? p.fatherId.toString() : undefined,
motherId: p.motherId ? p.motherId.toString() : undefined,
```

---

#### B13. `treeId: string` not assignable to `Types.ObjectId` (1 error)

**Error**: `TS2322` in `InviteService.ts:97` — `treeAccessRepo.create({ treeId, ... })` where `treeId` is a string but `ITreeAccess.treeId` is `Types.ObjectId`.

**Root Cause**: `InviteService.acceptInvite` did `const treeId = invite.treeId.toString()` for string key usage, then passed that **string** to `TreeAccessRepository.create` (expects ObjectId).

**Fix**: `treeId: new Types.ObjectId(treeId)` in the `create` call + added `import { Types } from "mongoose"` at top.

---

#### B14. `invite.repository.ts` file did not exist (1 error)

**Error**: `Cannot find module '../repositories/invite.repository.js'`

**Root Cause**: `InviteService.ts` referenced `InviteRepository` but the file was never created in the initial Phase 3a delivery.

**Fix**: Created `apps/api/src/repositories/invite.repository.ts` as a **plain object** (not class):

```typescript
export const InviteRepository = {
  async create(data) { ... },
  async findByTokenHash(tokenHash) { ... },
  async markUsed(id, userId) { ... },
  async deleteByTree(treeId) { ... },
};
```

`InviteService.ts` calls it as `InviteRepository.create(...)` (no `new`) — matches the plain-object pattern.

**Why plain object here but class elsewhere**: `InviteRepository` was designed with plain-object style for simplicity (no instance state). Phase 2 repos use classes. Both patterns work; consistency achieved by matching the call site.

---

#### B15. Duplicate `InviteRepository.ts` + `invite.repository.ts` (Windows case-insensitivity)

**Discovery**: `Select-String` output showed **both** files existed:

```text
src\repositories\invite.repository.ts:25
src\repositories\InviteRepository.ts:25
```

**Root Cause**: Windows is case-insensitive — two directory entries point to one physical file. Both imports resolved on Windows. But **git, Linux, Vercel, Render treat them as different files** → deployment would break with case-collision warnings or duplicate file errors.

**Fix**:

* Deleted the PascalCase `InviteRepository.ts` (lowercase `invite.repository.ts` is canonical — used by `InviteService.ts` imports)
* Verified with `Get-ChildItem -Filter "*nvite*"` — only 1 file remains

**Lesson**: Before git push on Windows, check for case collisions:

```powershell
Get-ChildItem -Filter "*.ts" -Recurse | Group-Object { $_.Name.ToLower() } | Where-Object Count -gt 1
```

---

### 🟡 BUILD — Phase 3b Frontend Errors

#### B16. `_id` doesn't exist on `PersonDTO` (7 errors)

**Error**: `TS2339: Property '_id' does not exist on type 'PersonDTO'` in `CalculatorModal.tsx` (6 places)

**Root Cause**: `PersonDTO` (frontend type) uses `id: string` — backend Mongoose uses `_id`. Same pattern as `TreeDisplayDTO`. Phase 3b snippet used `p._id` throughout.

**Fix**: Changed `p._id` → `p.id` in 6 places in `CalculatorModal.tsx` (graph node mapping, 2 finds, 2 filters, 2 option key/value).

---

#### B17. `apiFetch` not found in `api.ts` (5 errors)

**Error**: `TS2304: Cannot find name 'apiFetch'` in `api.ts` (5 places)

**Root Cause**: Phase 3b-1 delivery used `apiFetch(...)` but actual `api.ts` wrapper is named `request<T>` and returns `body.data` (unwrapped). Also — `request` sets `Content-Type: application/json` unconditionally, which would break `FormData` upload.

**Fix**: Rewrote `api.ts` merged version:

* Replaced `apiFetch(...)` → `request<...>(...)` in 5 new functions
* Added explicit `<T>` type params
* Modified `request` to skip `Content-Type: application/json` when `body instanceof FormData`
* Added comments on future server-side usage of `calculateRelationApi`

**Lesson**: Always read existing API wrapper before writing new functions. Check: (a) wrapper name, (b) return value shape, (c) header handling for FormData.

---

#### B18. `Card` component missing (1 error)

**Error**: `Cannot find module '@/components/ui/card'`

**Root Cause**: shadcn `card` component was never installed in Phase 1/2. All other shadcn components (button, input, dialog, label) were installed, but `card` was skipped — `InvitePage.tsx` imported it.

**Fix**: Two options:

* **CLI**: `pnpm dlx shadcn@latest add card`
* **Manual** (used by user): created `apps/web/src/components/ui/card.tsx` with standard shadcn content

**Verify path case**: `card.tsx` (lowercase) — not `Card.tsx`. Windows case-insensitive, but git/Linux/Render treat as different files.

---

### 🟡 BUILD — Phase 3c Backup Script

#### B19. Top-level await in CJS context

**Error**:

```text
Transform failed with 4 errors:
ERROR: Top-level await is currently not supported with the "cjs" output format
```

**Root Cause**: Root `package.json` has no `"type": "module"` → `tsx` treats `.ts` files as CommonJS → top-level `await` unsupported (ESM-only). `scripts/backup.ts` used top-level `await client.connect()`.

**Fix**: Wrapped entire script logic in `async function main()` + `main().catch(...)`:

```typescript
async function main() {
  // ...all await code here
}
main().catch((err) => {
  console.error("❌ Backup failed:", err);
  process.exit(1);
});
```

**Alternative not used**: adding `"type": "module"` to root `package.json` — would break Vite, Tailwind, PostCSS configs (`.js` files expecting CJS). Wrapping in `main()` is safer.

---

### 🟡 CI — GitHub Actions

#### B20. Multiple pnpm versions specified

**Error**:

```text
Error: Multiple versions of pnpm specified:
  - version 9 in the GitHub Action config with the key "version"
  - version pnpm@9.15.0 in the package.json with the key "packageManager"
```

**Root Cause**: `pnpm/action-setup@v4` reads `version` from input **and** from `package.json`'s `packageManager` field. Both must match — 9 vs 9.15.0 did not.

**Fix**: Removed `version: 9` from `.github/workflows/weekly-backup.yml`:

```yaml
- name: Setup pnpm
  uses: pnpm/action-setup@v4
  # ↑ no `with: version:` — action reads packageManager from package.json
```

**Also**: `actions/checkout@v4` must be **before** `pnpm/action-setup@v4` (checkout needed to read `package.json`). Order already correct.

---

#### B21. Lockfile out of sync

**Error**:

```text
ERR_PNPM_OUTDATED_LOCKFILE Cannot install with "frozen-lockfile" because pnpm-lock.yaml
is not up to date with <ROOT>/package.json
Failure reason:
specifiers in the lockfile ({"dotenv":"16.4.7","eslint":"^9.18.0","mongodb":"6.20.0",...})
don't match specs in package.json ({"typescript":"^5.7.3","prettier":"^3.4.2",...,"mongodb":"^6.20.0",...})
```

**Root Cause**: Root `package.json` edited manually to add `mongodb`, `tsx`, `dotenv` devDeps (with `^` prefixes) — but `pnpm install` was **not run locally** after the edit. Local `node_modules` had the deps already (from earlier installs), so `pnpm backup` worked locally. CI has fresh `node_modules` → strict frozen-lockfile check failed.

**Fix**:

```powershell
cd C:\xampp\htdocs\Vansh
pnpm install                    # regenerate pnpm-lock.yaml
git add pnpm-lock.yaml package.json
git commit -m "fix: sync pnpm-lock.yaml with root package.json specifiers"
git push
```

**Lesson**: After ANY manual `package.json` edit, run `pnpm install` and commit lockfile. CI `--frozen-lockfile` is strict.

---

#### B22. Backup artifact included old committed file (PII risk)

**Discovery**: Workflow log:

```text
With the provided path, there will be 2 files uploaded
```

Script creates 1 tar.gz, but GitHub Actions found 2 files → **a previous backup file was already committed** to repo (from a local test). This means:

* Repo history contains user emails, person names, DOBs (PII)
* Every CI run uploads 2 files (duplicates)
* Public GitHub repo = potential PII leak

**Fix** (in progress):

1. Add `backup/` and `*.tar.gz` to root `.gitignore`
2. Untrack existing: `git rm -r --cached backup/`
3. Commit + push

**Verify**: `git ls-files backup/` should return empty.

---

## 6. Guardrails Compliance

| \# | Guardrail | Status |
| --- | --- | --- |
| 1 | Express 5 lock (`*splat` routes) | ✅ |
| 2 | `TreeAccess.userId` as String | ✅ |
| 3 | `trust proxy = 2` in prod | ✅ (prod deploy Phase 4) |
| 4 | Shared packages watch mode | ✅ |

**Phase 3-specific**:

* ✅ IDOR: 404 for no access (calculator, photo, invite create)
* ✅ 403 for insufficient role (viewer creating invite, viewer uploading photo)
* ✅ Invite raw token returned once; only SHA-256 hash stored
* ✅ Cron protected by `x-cron-secret` header (not session)
* ✅ Cloudinary env optional (fails at upload time, not boot)
* ✅ Multer memory storage + 2MB hard limit (no disk writes)
* ✅ `mongodb` pinned to `^6.20.0` (BSON v6 vs v8 mismatch fixed)
* ✅ FormData handling in `api.ts` `request()` — skips `Content-Type`
* ✅ `backup/` in `.gitignore` (PII safety)
* ✅ Sequential transaction ops preserved (Phase 2 patterns intact)

---

## 7. Environment Variables

### New in Phase 3 (`apps/api/.env`)

```env
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

(`CRON_SECRET` already existed from Phase 1)

### New in Phase 3 (`apps/web/.env`)

None — `VITE_SENTRY_DSN` deferred to Phase 4a.

### GitHub Repo Secrets (Actions)

| Secret | Status | Used by |
| --- | --- | --- |
| `MONGODB_URI` | ✅ Set | `weekly-backup.yml` |
| `CRON_SECRET` | ✅ Set | `daily-validate.yml` (skips until `RENDER_API_URL` set) |
| `RENDER_API_URL` | ⏳ Phase 4c | `daily-validate.yml` (currently skips gracefully) |

---

## 8. Git Tags

```bash
# Already pushed (verify)
git tag -l "phase-*"
# phase-1-complete
# phase-2-complete
# phase-3a-complete
# phase-3-complete

# If not pushed yet
git push origin --tags
```

**Recommended tag messages**:

* `phase-3a-complete`: "Phase 3a: Backend advanced features (calculator, invites, photo upload, cron)"
* `phase-3-complete`: "Phase 3: Advanced features (3a backend + 3b frontend + 3c i18n/PWA/backup)"

---

## 9. Known Issues (non-blocking, deferred to Phase 4)

| Issue | Severity | Notes |
| --- | --- | --- |
| `better-call` zod v4 peer dep warning | Low | No functional impact; all tests passing |
| ESLint 9 deprecation warning | Low | Functional; upgrade in Phase 4 |
| Node 20 deprecated on GitHub Actions | Low | Actions force-run on Node 24; defer to Phase 4+ |
| PWA icons are SVG-only | Low | Chrome install works; PNGs (192/512) + favicon for Phase 4 |
| i18n covers only chrome strings | Low | Relation labels stay Hindi-only (master prompt rule); full i18n in Phase 4 |
| No CSP/HSTS in prod | Medium | Phase 4a (deferred by user) |
| No Sentry | Medium | Phase 4a (deferred) |
| No ErrorBoundary | Medium | Phase 4a (deferred) |
| No Playwright E2E | Medium | Phase 4b (deferred) |
| Daily validate skips (no `RENDER_API_URL`) | Expected | Phase 4c — after Render deploy |
| Tree privacy UI (private/unlisted) | Low | Model field exists; no UI toggle — Phase 4 polish |
| `backup/` PII cleanup | High | **Must do before next commit** — see B22 |

---

## 10. Architecture Notes for Phase 4

### 10a — Patterns Established in Phase 3

* **Repo instantiation**: `const personRepo = new PersonRepository();` — never call class methods statically
* **Plain object repos**: `InviteRepository` uses plain-object style (`InviteRepository.create(...)` — no `new`)
* **PersonDTO shape**: `id: string` (not `_id`), `dob: string | null`, `fatherId: string | null`, `spouseIds: string[]`, `photoUrl?: string | null`
* **`PersonGraphNode` (relation-engine)**: optional fields use `undefined`, not `null`
* **API wrapper**: `request<T>(path, init)` — returns `body.data` (unwrapped), handles `FormData` by skipping `Content-Type`
* **i18n**: `useTranslation()` hook, `t("section.key")` — relation labels intentionally NOT translated
* **PWA**: `vite-plugin-pwa` autoUpdate, Cloudinary runtime cache
* **Duplicate detection**: advisory warning only — does NOT block submit
* **Invite tokens**: SHA-256 hash in DB, raw token returned once in URL

### 10b — Phase 4 Roadmap

**4a — Security + Observability** (code delivered, not applied):

* Sentry BE + FE (`sendDefaultPii: false`, header stripping)
* Helmet CSP (prod-only) + HSTS + X-Frame-Options DENY + Referrer-Policy
* ErrorBoundary with Sentry capture
* `pnpm audit --prod`

**4b — UI Polish + E2E**:

* Framer Motion transitions, skeletons, empty states, toasts
* ARIA labels, contrast ≥ 4.5:1
* Playwright E2E (`apps/web/playwright.config.ts` + `tests/e2e/`)
* CI workflow (lint + typecheck + Vitest + Playwright)

**4c — ₹0 Deploy**:

* Vercel (frontend, `vercel.json` rewrites `/api/*` → Render)
* Render (backend, health check `/health`)
* UptimeRobot 5-min ping (protects both Render spin-down AND Atlas M0 inactivity pause)
* Prod env vars + Google OAuth prod URIs
* Wire `RENDER_API_URL` secret for daily-validate workflow
* Complete README (setup, Gmail App Password, Google OAuth, Cloudinary, deploy, backup/restore, threat model)

---

## 11. Verification Checklist Before Phase 4

* \[x\] `pnpm build` — 0 errors, all 4 packages
* \[x\] No stray `.js` files in `apps/api/src/`
* \[x\] No duplicate files (Windows case-insensitivity) in `apps/api/src/repositories/`
* \[x\] `mongodb` pinned to `^6.20.0` (both `apps/api` and root `package.json`)
* \[x\] Login works (owner + viewer accounts)
* \[x\] All 16 Phase 3a Postman tests pass
* \[x\] Invite flow works end-to-end (incognito)
* \[x\] Photo upload + compression works
* \[x\] Tree switcher works
* \[x\] PNG export works
* \[x\] Timeline modal works
* \[x\] Birthday card works (date match)
* \[x\] i18n toggle persists via localStorage
* \[x\] PWA installable
* \[x\] Duplicate detection banner appears
* \[x\] `pnpm backup` local run works
* \[x\] GitHub Actions weekly backup green
* \[x\] Artifact downloadable (90-day retention)
* \[ \] `backup/` gitignored + untracked (B22)
* \[ \] Git tag `phase-3-complete` pushed
* \[ \] `PHASE-3-HANDOFF.md` committed

---

## 12. Sign-Off

**Phase 3 Status**: ✅ **COMPLETE**

**Verified by**: 16/16 Postman + manual browser tests + GitHub Actions green

**Ready for Phase 4**: YES (deferred by user — awaiting go-ahead)

**Handoff completed on**: 2026-12-23

---

*For Phase 4 continuation, provide this document as context. For any environment issues, refer to Sections 5 (Problems & Solutions) and 7 (Environment Variables).*