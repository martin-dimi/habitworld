import { toggleCompletionSchema } from '@habitworld/shared';
import { zValidator } from '@hono/zod-validator';
import { and, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { db } from '../db';
import { completions } from '../db/schema';

export const completionsRoute = new Hono()
  .get('/', async (c) => {
    const habitId = c.req.query('habitId');
    const rows = habitId
      ? await db.select().from(completions).where(eq(completions.habitId, habitId)).all()
      : await db.select().from(completions).all();
    return c.json(rows);
  })
  .post('/toggle', zValidator('json', toggleCompletionSchema), async (c) => {
    const { habitId, date } = c.req.valid('json');
    const existing = await db
      .select()
      .from(completions)
      .where(and(eq(completions.habitId, habitId), eq(completions.date, date)))
      .get();

    if (existing) {
      await db.delete(completions).where(eq(completions.id, existing.id));
      return c.json({ completed: false });
    }
    const [row] = await db.insert(completions).values({ habitId, date }).returning();
    return c.json({ completed: true, completion: row });
  });
