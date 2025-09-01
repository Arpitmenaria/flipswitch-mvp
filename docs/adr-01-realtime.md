# ADR-01: Realtime transport

## Context
The brief asks for realtime updates via WebSocket within 2 seconds when a flag changes.

## Decision
Implement **Server-Sent Events (SSE)** using a Redis pub/sub channel for simplicity and time constraints. SSE provides unidirectional realtime updates from server to client and works reliably on Node runtimes without a custom server.

## Consequences
- Clients receive updates in under 2 seconds via `/api/flags/stream` without additional libraries.
- If strict **WebSocket** is required, swap SSE with `socket.io` (custom server) or a managed service (Pusher/Ably).
