import { createHabitSchema, updateHabitSchema } from '@habitworld/shared';
import { zValidator } from '@hono/zod-validator';
import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { db } from '../db';
import { habits } from '../db/schema';

export const habitsRoute = new Hono()
  .get('/', async (c) => {
    const rows = await db.select().from(habits).all();
    return c.json(rows);
  })
  .post('/', zValidator('json', createHabitSchema), async (c) => {
    const input = c.req.valid('json');
    const [row] = await db.insert(habits).values(input).returning();
    return c.json(row, 201);
  })
  .get('/:id', async (c) => {
    const row = await db.select().from(habits).where(eq(habits.id, c.req.param('id'))).get();
    if (!row) return c.json({ error: 'not found' }, 404);
    return c.json(row);
  })
  .patch('/:id', zValidator('json', updateHabitSchema), async (c) => {
    const [row] = await db
      .update(habits)
      .set(c.req.valid('json'))
      .where(eq(habits.id, c.req.param('id')))
      .returning();
    if (!row) return c.json({ error: 'not found' }, 404);
    return c.json(row);
  })
  .delete('/:id', async (c) => {
    await db.delete(habits).where(eq(habits.id, c.req.param('id')));
    return c.body(null, 204);
  });
