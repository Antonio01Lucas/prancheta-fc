import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { squadService } from "../services/squadService";

export function useSquad(clubId?: number) {
  const queryClient = useQueryClient();

  // Hook para buscar o elenco completo do clube selecionado
  const squadQuery = useQuery({
    queryKey: ["squad", clubId],
    queryFn: () => (clubId ? squadService.getSquadByClub(clubId) : []),
    enabled: !!clubId, // Evita disparar se o treinador ainda não escolheu um time
  });

  // Hook para buscar os jogadores livres no mercado de transferências
  const freeAgentsQuery = useQuery({
    queryKey: ["freeAgents"],
    queryFn: () => squadService.getFreeAgents(),
  });

  // Mutação para gerenciar a saúde do atleta (desgaste pós-jogo ou tratamento)
  const updateBiologicalStateMutation = useMutation({
    mutationFn: ({
      playerId,
      newFitness,
      fitnessCeiling,
      weeksInjured,
      clinicalImpact,
    }: {
      playerId: number;
      newFitness: number;
      fitnessCeiling: number;
      weeksInjured: number;
      clinicalImpact: "afastamento" | "sacrificio" | null;
    }) => {
      return squadService.updateBiologicalState(
        playerId,
        newFitness,
        fitnessCeiling,
        weeksInjured,
        clinicalImpact,
      );
    },
    onSuccess: () => {
      // Atualiza o elenco e a lista de agentes livres para refletir o boletim médico imediatamente
      queryClient.invalidateQueries({ queryKey: ["squad", clubId] });
      queryClient.invalidateQueries({ queryKey: ["freeAgents"] });
    },
  });

  return {
    squad: squadQuery.data ?? [],
    isLoadingSquad: squadQuery.isLoading,
    freeAgents: freeAgentsQuery.data ?? [],
    isLoadingFreeAgents: freeAgentsQuery.isLoading,
    updateBiologicalState: updateBiologicalStateMutation.mutate,
    isUpdatingBiology: updateBiologicalStateMutation.isPending,
  };
}
