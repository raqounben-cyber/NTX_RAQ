---
name: Orval hook signatures
description: Correct usage patterns for Orval-generated query hooks — params ordering and required queryKey
---

## Rule
Orval-generated hooks with params use `(params?, options?)` signature — params come first, NOT wrapped in `query`.

**Why:** The generated hooks pass params directly to the fetcher, not through TanStack Query options. Wrapping in `{ query: { ... } }` passes them as query options (a TS error) or silently ignores them.

## How to apply

```ts
// CORRECT — params object first, options second
const { data } = useListProducts({ search: "foo", categoryId: 3 });

// WRONG — wrapping params in query object
const { data } = useListProducts({ query: { search: "foo" } }); // TS error

// For conditional fetching, always include queryKey alongside enabled
const { data } = useGetProduct(id, {
  query: {
    enabled: !!id,
    queryKey: getGetProductQueryKey(id), // required when passing enabled
  }
});

// No-param hooks (useGetCart, useGetMe) just take options
const { data } = useGetCart({
  query: {
    enabled: isAuthenticated,
    queryKey: getGetCartQueryKey(),
  }
});
```

## Affected hooks (all follow this pattern)
- `useListProducts(params?, options?)`
- `useGetFeaturedProducts(params?, options?)`
- `useListOrders(params?, options?)`
- `useListUsers(params?, options?)`
- `useGetCart(options?)`
- `useGetMe(options?)`
- `useGetProduct(id, options?)`
- `useGetCategory(id, options?)`
