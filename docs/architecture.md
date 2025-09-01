# FlipSwitch Architecture (MVP)

```mermaid
flowchart LR
  subgraph Client
    UI[Dashboard (Flags, Logs, Eval Panel)]
    SSE[EventSource /api/flags/stream]
  end

  subgraph Next API
    FlagsCRUD[/api/flags CRUD/]
    Eval[/api/evaluate/]
    Logs[/api/logs/]
  end

  Redis[(Redis)]
  DB[(PostgreSQL + Prisma)]

  UI --> FlagsCRUD
  UI --> Logs
  UI --> Eval
  SSE --> UI

  FlagsCRUD --> DB
  FlagsCRUD --> Redis
  Eval --> Redis
  Eval --> DB

  FlagsCRUD -- publish --> Redis
  Redis -- stream --> SSE

```
