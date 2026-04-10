import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { completionsRoute } from './routes/completions';
import { habitsRoute } from './routes/habits';

const app = new Hono()
  .use('*', logger())
  .use('*', cors())
  .get('/', (c) => c.json({ name: 'habitworld-api', ok: true }))
  .route('/habits', habitsRoute)
  .route('/completions', completionsRoute);

export type AppType = typeof app;
export default { port: Number(process.env.PORT ?? 3001), fetch: app.fetch };
