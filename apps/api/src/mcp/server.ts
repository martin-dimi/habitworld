import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { completions, habits } from '../db/schema';

const todayIso = () => new Date().toISOString().slice(0, 10);

export function createMcpServer() {
  const server = new McpServer(
    { name: 'habitworld', version: '0.0.1' },
    { instructions: 'Track the user habits. Dates are YYYY-MM-DD in local time.' },
  );

  server.tool('list_habits', {}, async () => {
    const rows = await db.select().from(habits).all();
    return { content: [{ type: 'text', text: JSON.stringify(rows, null, 2) }] };
  });

  server.tool(
    'add_habit',
    {
      name: z.string().min(1),
      description: z.string().optional(),
      color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    },
    async (input) => {
      const [row] = await db.insert(habits).values(input).returning();
      return { content: [{ type: 'text', text: JSON.stringify(row) }] };
    },
  );

  server.tool(
    'mark_complete',
    {
      habitId: z.string(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    },
    async ({ habitId, date }) => {
      const d = date ?? todayIso();
      const existing = await db
        .select()
        .from(completions)
        .where(and(eq(completions.habitId, habitId), eq(completions.date, d)))
        .get();
      if (existing) {
        return { content: [{ type: 'text', text: `Already marked for ${d}` }] };
      }
      await db.insert(completions).values({ habitId, date: d });
      return { content: [{ type: 'text', text: `Marked ${habitId} complete for ${d}` }] };
    },
  );

  server.tool('get_streak', { habitId: z.string() }, async ({ habitId }) => {
    const rows = await db
      .select({ date: completions.date })
      .from(completions)
      .where(eq(completions.habitId, habitId))
      .orderBy(sql`date desc`)
      .all();

    const dates = new Set(rows.map((r) => r.date));
    let streak = 0;
    const cursor = new Date();
    while (dates.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { content: [{ type: 'text', text: `Current streak: ${streak} days` }] };
  });

  return server;
}
