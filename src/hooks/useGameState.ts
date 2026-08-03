import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gameService } from "../services/gameService";
import { timeEngine } from "../engines/timeEngine";

export function useGameState() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["game_state"],
    queryFn: () => gameService.getGameState(),
  });

  const advanceTimeMutation = useMutation({
    mutationFn: (dias: number) => timeEngine.advanceTime(dias, 1), // Passa dias dinamicamente e ID do clube = 1
    onSuccess: () => {
      // Quando o tempo avançar, invalidamos o cache
      queryClient.invalidateQueries({ queryKey: ["game_state"] });
      queryClient.invalidateQueries({ queryKey: ["jogadores"] });
      queryClient.invalidateQueries({ queryKey: ["clube_principal"] });
    }
  });

  return {
    gameState: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    advanceTime: advanceTimeMutation.mutate,
    isAdvancing: advanceTimeMutation.isPending,
  };
}
