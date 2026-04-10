import type { Habit } from '@habitworld/shared';
import { queryOptions } from '@tanstack/react-query';
import { api } from './api';

export const habitsQuery = () =>
  queryOptions<Habit[]>({
    queryKey: ['habits'],
    queryFn: api.listHabits,
  });

export const completionsQuery = (habitId: string) =>
  queryOptions({
    queryKey: ['completions', habitId],
    queryFn: () => api.listCompletions(habitId),
  });
