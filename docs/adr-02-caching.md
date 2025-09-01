# ADR-02: Caching compiled flags

## Decision
Cache all flags per workspace in **Redis** under `ws:<workspaceId>:flags` with a short TTL (60s). Invalidate and publish `flags_updated` on create/update/delete.

## Rationale
- Meet p95 <= 100ms by avoiding DB round-trips.
- Simple invalidation story on writes.
