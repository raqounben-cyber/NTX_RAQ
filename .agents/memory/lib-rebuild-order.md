---
name: Workspace libs rebuild order
description: When to run typecheck:libs before checking api-server or other leaf packages
---

After adding or changing exports in any `lib/*` package (e.g. `@workspace/db` schema files), the TypeScript declarations become stale. Leaf packages like `api-server` will fail with "Module has no exported member" errors.

**Rule:** Run `pnpm run typecheck:libs` before `pnpm --filter @workspace/api-server run typecheck` whenever a lib has changed.

**Why:** Libs use composite TypeScript builds. The declarations are cached on disk. Without rebuilding, the old `.d.ts` files are used.

**How to apply:** Any time you add new table exports to `lib/db/src/schema/index.ts` or add new functions to any lib, rebuild libs first.
