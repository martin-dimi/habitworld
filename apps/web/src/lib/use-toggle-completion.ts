import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';

type CompletionRow = { id: string; habitId: string; date: string };

export function useToggleCompletion(habitId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (date: string) => api.toggleCompletion(habitId, date),
    onMutate: async (date) => {
      await qc.cancelQueries({ queryKey: ['completions', habitId] });
      const prev = qc.getQueryData<CompletionRow[]>(['completions', habitId]);
      qc.setQueryData<CompletionRow[]>(['completions', habitId], (cur = []) => {
        if (cur.find((c) => c.date === date)) {
          return cur.filter((c) => c.date !== date);
        }
        return [...cur, { id: `tmp-${date}`, habitId, date }];
      });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(['completions', habitId], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['completions', habitId] }),
  });
}
