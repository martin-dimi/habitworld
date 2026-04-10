import type { CreateHabit, Habit } from '@habitworld/shared';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  listHabits: () => request<Habit[]>('/habits'),
  createHabit: (input: CreateHabit) =>
    request<Habit>('/habits', { method: 'POST', body: JSON.stringify(input) }),
  listCompletions: (habitId: string) =>
    request<Array<{ id: string; habitId: string; date: string }>>(
      `/completions?habitId=${habitId}`,
    ),
  toggleCompletion: (habitId: string, date: string) =>
    request<{ completed: boolean }>('/completions/toggle', {
      method: 'POST',
      body: JSON.stringify({ habitId, date }),
    }),
};
