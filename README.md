# HabitWorld

Cross-platform habit tracker with an MCP server, so AI agents can track your habits too.

## Stack

- **apps/api** - Hono + Drizzle (SQLite via libsql). Exposes REST + stdio MCP server.
- **apps/web** - TanStack Start + Tailwind v4 + shadcn.
- **apps/mobile** - Expo (React Native) + React Query.
- **packages/shared** - Zod schemas and TS types shared across all apps.

## Getting started

```sh
bun install
bun --cwd apps/api db:migrate   # create SQLite tables
bun --cwd apps/api seed         # optional: seed 6 example habits with 90 days of history
bun run dev:api                 # http://localhost:3001
bun run dev:web                 # http://localhost:3000
bun run dev:mobile              # Expo
```

## MCP

Run the stdio MCP server locally:

```sh
bun --cwd apps/api mcp
```

Add it to `~/.claude/settings.json` or `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "habitworld": {
      "command": "bun",
      "args": ["--cwd", "/Users/fridge/Projects/habitworld/apps/api", "run", "mcp"]
    }
  }
}
```

Tools exposed: `list_habits`, `add_habit`, `mark_complete`, `get_streak`.
