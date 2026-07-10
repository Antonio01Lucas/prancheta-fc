// Importamos o cliente do Supabase
import { supabase } from "./supabaseClient";
// Importamos a interface que dita a estrutura de dados de um jogador
import { Jogador } from "../types/game";

export const squadService = {
  /**
   * Retorna todos os jogadores que pertencem a um clube específico (HUB 3.2).
   * Alimenta a tela de escalação, tática e gerenciamento do plantel principal.
   */
  async getSquadByClub(clubId: number): Promise<Jogador[]> {
    const { data, error } = await supabase
      .from("jogadores")
      .select("*")
      .eq("clube_id", clubId)
      .order("posicao", { ascending: true }); // Agrupa o elenco por posições (GR, DC, PL...)

    if (error) {
      console.error(`Erro ao buscar elenco do clube ${clubId}:`, error.message);
      throw new Error("Falha ao carregar o elenco do time.");
    }

    return data as Jogador[];
  },

  /**
   * Filtra o mercado global em busca de "Agentes Livres" (sem contrato ativo).
   * Menu tático de contratações emergenciais a custo zero de transferência (HUB 5.2).
   */
  async getFreeAgents(): Promise<Jogador[]> {
    const { data, error } = await supabase
      .from("jogadores")
      .select("*")
      .is("clube_id", null) // Procura registros onde o clube_id é NULL
      .order("criacao", { ascending: false }); // Lista os jogadores mais técnicos primeiro

    if (error) {
      console.error("Erro ao buscar agentes livres:", error.message);
      throw new Error("Falha ao carregar o mercado de agentes livres.");
    }

    return data as Jogador[];
  },

  /**
   * Atualiza a saúde e a integridade biológica do atleta.
   * Chamado pela Match Engine para reduzir a Forma Física (%) no pós-jogo,
   * ou pelo Departamento Médico para avançar semanas de tratamento de lesões.
   */
  async updateBiologicalState(
    playerId: number,
    newFitness: number,
    fitnessCeiling: number,
    weeksInjured: number,
    clinicalImpact: "afastamento" | "sacrificio" | null,
  ): Promise<boolean> {
    const { error } = await supabase
      .from("jogadores")
      .update({
        forma_fisica: newFitness,
        teto_forma_fisica: fitnessCeiling,
        semanas_lesado: weeksInjured,
        tipo_impacto_clinico: clinicalImpact,
      })
      .eq("id", playerId);

    if (error) {
      console.error(
        `Erro ao atualizar boletim médico do atleta ${playerId}:`,
        error.message,
      );
      return false;
    }

    return true;
  },

  /**
   * Executa a movimentação de mercado de um atleta para um novo clube.
   * Modifica o vínculo de ID da equipe, o novo salário e tempo de contrato restante.
   */
  async transferPlayer(
    playerId: number,
    newClubId: number | null, // null se o jogador for dispensado e virar agente livre
    newWeeklySalary: number,
    contractMonthsRemaining: number,
  ): Promise<boolean> {
    const { error } = await supabase
      .from("jogadores")
      .update({
        clube_id: newClubId,
        salario_semanal: newWeeklySalary,
        meses_contrato_restantes: contractMonthsRemaining,
        forma_fisica: 100.0, // Reseta o cansaço do jogador ao se apresentar ao novo clube
      })
      .eq("id", playerId);

    if (error) {
      console.error(`Erro ao transferir atleta ${playerId}:`, error.message);
      return false;
    }

    return true;
  },
};
