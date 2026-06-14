---
name: Express 5 TypeScript return pattern
description: How to write early returns in Express 5 async route handlers without TS7030 errors
---

Express 5 async handlers are typed as returning `Promise<void>`. Returning the result of `res.json()` causes TS7030 ("Not all code paths return a value").

**Rule:** Always separate the response call from the return:
```typescript
// WRONG — causes TS7030
if (!user) return res.status(404).json({ error: "Not found" });

// CORRECT
if (!user) { res.status(404).json({ error: "Not found" }); return; }
```

**Why:** `res.json()` returns `Response` type in Express 5, not `void`. The handler return type is `Promise<void>`, so returning non-void triggers TS7030.

**How to apply:** Applies to all async route handlers in Express 5. Also applies to middleware functions.
