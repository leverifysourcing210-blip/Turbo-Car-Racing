import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertRaceResult } from "@shared/routes";

export function useBestRaces() {
  return useQuery({
    queryKey: [api.races.listBest.path],
    queryFn: async () => {
      const res = await fetch(api.races.listBest.path);
      if (!res.ok) throw new Error("Failed to fetch leaderboard");
      return api.races.listBest.responses[200].parse(await res.json());
    },
  });
}

export function useSaveRace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertRaceResult) => {
      const res = await fetch(api.races.create.path, {
        method: api.races.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        throw new Error("Failed to save race result");
      }
      return api.races.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.races.listBest.path] });
    },
  });
}
