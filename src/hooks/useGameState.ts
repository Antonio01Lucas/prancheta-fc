import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { gameService } from "../services/gameService";
import { timeEngine } from "../engines/timeEngine";

export function useGameState() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["game_state"],
    queryFn: () => gameService.getGameState(),
  });

  const advanceDayMutation = useMutation({
    mutationFn: () => timeEngine.advanceDay(),
    onSuccess: () => {
      // Quando o dia avançar, invalidamos quase todo o cache,
      // pois os dados biológicos, financeiros e estado de jogo podem mudar.
      queryClient.invalidateQueries({ queryKey: ["game_state"] });
      queryClient.invalidateQueries({ queryKey: ["jogadores"] });
      queryClient.invalidateQueries({ queryKey: ["clube_principal"] });
    }
  });

  return {
    gameState: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    advanceDay: advanceDayMutation.mutate,
    isAdvancing: advanceDayMutation.isPending,
  };
}
