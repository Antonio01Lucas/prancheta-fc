import { useQuery } from "@tanstack/react-query";
import { jogadorService } from "../services/jogadorService";

export function useJogadoresByClube(clubeId: number) {
  return useQuery({
    queryKey: ["jogadores", "clube", clubeId],
    queryFn: () => jogadorService.getJogadoresByClube(clubeId),
    staleTime: 1000 * 60 * 5, // 5 minutos de cache
  });
}
