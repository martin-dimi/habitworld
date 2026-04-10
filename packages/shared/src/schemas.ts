import { z } from 'zod';

export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');

export const habitSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).nullable(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  icon: z.string().nullable(),
  createdAt: z.string(),
  archivedAt: z.string().nullable(),
});

export const createHabitSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  icon: z.string().optional(),
});

export const updateHabitSchema = createHabitSchema.partial();

export const completionSchema = z.object({
  id: z.string(),
  habitId: z.string(),
  date: isoDate,
  createdAt: z.string(),
});

export const toggleCompletionSchema = z.object({
  habitId: z.string(),
  date: isoDate,
});

export type Habit = z.infer<typeof habitSchema>;
export type CreateHabit = z.infer<typeof createHabitSchema>;
export type UpdateHabit = z.infer<typeof updateHabitSchema>;
export type Completion = z.infer<typeof completionSchema>;
