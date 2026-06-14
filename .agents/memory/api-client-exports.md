---
name: api-client-react package exports
description: Sub-path imports from @workspace/api-client-react require explicit exports entries
---

Vite resolves workspace package imports via the `exports` field in package.json. Sub-path imports like `@workspace/api-client-react/src/custom-fetch` fail with "Missing specifier" unless explicitly declared.

**Rule:** Add all sub-paths used by consuming packages to `lib/api-client-react/package.json` exports:
```json
{
  "exports": {
    ".": "./src/index.ts",
    "./src/custom-fetch": "./src/custom-fetch.ts",
    "./src/generated/api.schemas": "./src/generated/api.schemas.ts"
  }
}
```

**Why:** Node/Vite package resolution respects the `exports` field. Without it, sub-path imports fail even if the file exists on disk.

**How to apply:** Whenever a design subagent imports a sub-path from a workspace lib, add that path to the lib's exports map.
