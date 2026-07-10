import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { clubService } from "../services/clubService";

export function useClub(clubId?: number) {
  const queryClient = useQueryClient();

  // Hook para buscar a lista completa de todos os clubes do simulador
  const clubsQuery = useQuery({
    queryKey: ["clubs"],
    queryFn: () => clubService.getClubs(),
  });

  // Hook para buscar os detalhes de um clube específico pelo ID
  const singleClubQuery = useQuery({
    queryKey: ["club", clubId],
    queryFn: () => (clubId ? clubService.getClubById(clubId) : null),
    enabled: !!clubId, // Só dispara a query se o clubId for fornecido
  });

  // Mutação para dar upgrade na infraestrutura (CT e DM)
  const upgradeInfrastructureMutation = useMutation({
    mutationFn: ({
      trainingLevel,
      medicalLevel,
    }: {
      trainingLevel: number;
      medicalLevel: number;
    }) => {
      if (!clubId) throw new Error("ID do clube não fornecido.");
      return clubService.upgradeInfrastructure(
        clubId,
        trainingLevel,
        medicalLevel,
      );
    },
    // Quando o upgrade der certo no banco, limpamos o cache para forçar a tela a atualizar os níveis
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["club", clubId] });
    },
  });

  return {
    clubs: clubsQuery.data ?? [],
    isLoadingClubs: clubsQuery.isLoading,
    clubDetails: singleClubQuery.data ?? null,
    isLoadingClubDetails: singleClubQuery.isLoading,
    upgradeInfrastructure: upgradeInfrastructureMutation.mutate,
    isUpgrading: upgradeInfrastructureMutation.isPending,
  };
}
