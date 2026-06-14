---
name: Wouter v3 Route API
description: How to use Route components correctly in Wouter v3 (storefront uses ^3.3.5)
---

Wouter v3 removed the `render` prop from `<Route>`. The page renders blank with no console errors when `render` is used.

**Rule:** Always use the `component` prop:
```tsx
<Route path="/" component={() => <MyLayout><MyPage /></MyLayout>} />
```

**Why:** Wouter v3 only supports `component` prop and children-as-function pattern. The `render` prop was silently dropped and causes a blank render with no error.

**How to apply:** Any time a design subagent writes Wouter routes with `render={...}`, replace with `component={() => ...}`.
