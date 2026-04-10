import type { CreateHabit, Habit, UpdateHabit } from '@habitworld/shared';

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
  getHabit: (id: string) => request<Habit>(`/habits/${id}`),
  createHabit: (input: CreateHabit) =>
    request<Habit>('/habits', { method: 'POST', body: JSON.stringify(input) }),
  updateHabit: (id: string, input: UpdateHabit) =>
    request<Habit>(`/habits/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  deleteHabit: (id: string) =>
    request<void>(`/habits/${id}`, { method: 'DELETE' }),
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
