import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ActivityLog, Player, Scout, ScoutRating } from '@/lib/types';
import { apiFetch, login as loginApi } from '@/lib/api-client';

export function usePlayers() {
  return useQuery({
    queryKey: ['players'],
    queryFn: () => apiFetch<Player[]>('/players'),
  });
}

export function useScouts() {
  return useQuery({
    queryKey: ['scouts'],
    queryFn: () => apiFetch<Scout[]>('/scouts'),
  });
}

export function useRatings(scoutId?: string) {
  return useQuery({
    queryKey: ['ratings', scoutId ?? null],
    queryFn: () => {
      const qs = scoutId ? `?scoutId=${encodeURIComponent(scoutId)}` : '';
      return apiFetch<ScoutRating[]>(`/ratings${qs}`);
    },
  });
}

export function useActivityLogs() {
  return useQuery({
    queryKey: ['activity-logs'],
    queryFn: () => apiFetch<ActivityLog[]>('/activity-logs'),
  });
}

export function useLoginMutation() {
  return useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) => loginApi(username, password),
  });
}

export function useAddPlayerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      name: string;
      age: number;
      battingHand: 'Right' | 'Left';
      primaryRole: string;
      bowlingType?: string;
      nationality?: string;
      secondaryRole?: string;
      t20Batting?: {
        matches?: number;
        innings?: number;
        runs?: number;
        average?: number;
        strikeRate?: number;
        highestScore?: number;
        fifties?: number;
        hundreds?: number;
      };
      t20Bowling?: {
        matches?: number;
        innings?: number;
        overs?: number;
        wickets?: number;
        economy?: number;
        bowlingAverage?: number;
        strikeRate?: number;
        dotBallPercentage?: number;
      };
    }) =>
      apiFetch<Player>('/players', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['players'] }),
        qc.invalidateQueries({ queryKey: ['activity-logs'] }),
      ]);
    },
  });
}

export function useSubmitRatingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      playerId: string;
      battingRating: number;
      bowlingRating: number;
      fieldingRating: number;
      mentalToughness: number;
      roleFitRating: number;
      technicalComments: string;
      overallRecommendation: string;
      recommendedRole?: string;
    }) =>
      apiFetch<ScoutRating>('/ratings', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['ratings'] }),
        qc.invalidateQueries({ queryKey: ['activity-logs'] }),
        qc.invalidateQueries({ queryKey: ['scouts'] }),
        qc.invalidateQueries({ queryKey: ['players'] }),
      ]);
    },
  });
}

export function useDeleteSubmissionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ratingId: string) => apiFetch<void>(`/ratings/${encodeURIComponent(ratingId)}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['ratings'] }),
        qc.invalidateQueries({ queryKey: ['activity-logs'] }),
        qc.invalidateQueries({ queryKey: ['scouts'] }),
      ]);
    },
  });
}

export function useAddScoutMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; email: string; isActive?: boolean }) =>
      apiFetch<Scout>('/scouts', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['scouts'] }),
        qc.invalidateQueries({ queryKey: ['activity-logs'] }),
      ]);
    },
  });
}

export function useDeleteScoutMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (scoutId: string) => apiFetch<void>(`/scouts/${encodeURIComponent(scoutId)}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['scouts'] }),
        qc.invalidateQueries({ queryKey: ['activity-logs'] }),
      ]);
    },
  });
}

export function useAdminUpdatePlayerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      id: string;
      patch: Partial<{
        primaryRole: string;
        secondaryRole: string | null;
        manualRole: string | null;
        t20Batting: {
          matches?: number;
          innings?: number;
          runs?: number;
          average?: number;
          strikeRate?: number;
          highestScore?: number;
          fifties?: number;
          hundreds?: number;
        };
        t20Bowling: {
          matches?: number;
          innings?: number;
          overs?: number;
          wickets?: number;
          economy?: number;
          bowlingAverage?: number;
          strikeRate?: number;
          dotBallPercentage?: number;
        } | null;
        customFields: Record<string, unknown>;
      }>;
    }) =>
      apiFetch<Player>(`/players/${encodeURIComponent(input.id)}`, {
        method: 'PATCH',
        body: JSON.stringify(input.patch),
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['players'] });
    },
  });
}

export function useAdminDeletePlayerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (playerId: string) => apiFetch<void>(`/players/${encodeURIComponent(playerId)}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['players'] }),
        qc.invalidateQueries({ queryKey: ['ratings'] }),
        qc.invalidateQueries({ queryKey: ['activity-logs'] }),
      ]);
    },
  });
}

export function useScoutSetManualRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { playerId: string; manualRole: string }) =>
      apiFetch<void>(`/players/${encodeURIComponent(input.playerId)}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ manualRole: input.manualRole }),
      }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['players'] }),
        qc.invalidateQueries({ queryKey: ['activity-logs'] }),
      ]);
    },
  });
}
