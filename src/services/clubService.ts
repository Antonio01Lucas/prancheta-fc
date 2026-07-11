// Importamos o cliente do Supabase para conexão com o banco
import { supabase } from "./supabaseClient";
// Importamos o tipo estruturado da nossa entidade de clubes
import { Clube } from "../types/game";

export const clubService = {
  /**
   * Puxa a lista completa de clubes cadastrados.
   * Usado para renderizar tabelas de classificação e ligas (HUB 3.0).
   */
  async getClubs(): Promise<Clube[]> {
    const { data, error } = await supabase
      .from("clubes") // Nome exato da tabela no banco PostgreSQL
      .select("*")
      .order("reputacao", { ascending: false });

    if (error) {
      console.error("Erro ao buscar clubes:", error.message);
      throw new Error("Não foi possível carregar a lista de clubes.");
    }

    return data as Clube[];
  },

  /**
   * Puxa os dados detalhados de um clube específico pelo ID.
   * Usado para carregar a Dashboard principal do time do jogador.
   */
  async getClubById(id: number): Promise<Clube | null> {
    const { data, error } = await supabase
      .from("clubes")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error(`Erro ao buscar clube ID ${id}:`, error.message);
      return null;
    }

    return data as Clube;
  },

  /**
   * Atualiza o balanço financeiro do clube (HUB 5.0 - Finanças).
   * Controls budget and wages for Fair Play Financial rules.
   */
  async updateFinances(
    id: number,
    newBudget: number,
    newWageBill: number,
  ): Promise<boolean> {
    const { error } = await supabase
      .from("clubes")
      .update({
        orcamento_transferencia: newBudget,
        folha_salarial_atual: newWageBill,
      })
      .eq("id", id);

    if (error) {
      console.error(
        `Erro ao atualizar finanças do clube ${id}:`,
        error.message,
      );
      return false;
    }

    return true;
  },

  /**
   * Atualiza o nível das instalações do Centro de Treinamento e Departamento Médico (HUB 3.1).
   */
  async upgradeInfrastructure(
    id: number,
    newTrainingLevel: number,
    newMedicalLevel: number,
  ): Promise<boolean> {
    const { error } = await supabase
      .from("clubes")
      .update({
        nivel_ct: newTrainingLevel,
        nivel_dm: newMedicalLevel,
      })
      .eq("id", id);

    if (error) {
      console.error(
        `Erro ao dar upgrade na infraestrutura do clube ${id}:`,
        error.message,
      );
      return false;
    }

    return true;
  },
};
