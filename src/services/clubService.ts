// Importamos o cliente do Supabase que configuramos com as variáveis de ambiente
import { supabase } from "./supabaseClient";
// Importamos o tipo estruturado para garantir tipagem estrita no retorno das funções
import { Clube } from "../types/game";

export const clubeService = {
  /**
   * Puxa a lista completa de clubes cadastrados no banco de dados.
   * Útil para renderizar a tabela de classificação das ligas (HUB 3.0).
   */
  async getClubes(): Promise<Clube[]> {
    const { data, error } = await supabase
      .from("clubes") // Tabela alvo no Postgres
      .select("*") // Traz todas as colunas
      .order("reputacao", { ascending: false }); // Ordena por força/reputação do time

    if (error) {
      console.error("Erro ao buscar clubes:", error.message);
      throw new Error("Não foi possível carregar a lista de clubes.");
    }

    // Forçamos o TypeScript a entender que o retorno segue exatamente a nossa Interface
    return data as Clube[];
  },

  /**
   * Puxa os dados detalhados de um único clube através do seu ID.
   * Usado para carregar o painel principal do clube do treinador ativo.
   */
  async getClubeById(id: number): Promise<Clube | null> {
    const { data, error } = await supabase
      .from("clubes")
      .select("*")
      .eq("id", id) // Filtro WHERE id = :id
      .single(); // Garante que o banco retorne apenas um objeto, não um array

    if (error) {
      console.error(`Erro ao buscar clube ID ${id}:`, error.message);
      return null;
    }

    return data as Clube;
  },

  /**
   * Atualiza o orçamento e a folha salarial do clube (HUB 5.0 - Finanças).
   * Essencial para travar transações se o clube estourar o Fair Play Financeiro.
   */
  async updateFinancas(
    id: number,
    novoOrcamento: number,
    novaFolha: number,
  ): Promise<boolean> {
    const { error } = await supabase
      .from("clubes")
      .update({
        orcamento_transferencia: novoOrcamento,
        folha_salarial_current: novaFolha,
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
   * Lembra-te: Upgrades aqui reduzem a taxa de fadiga e o tempo de estaleiro dos atletas.
   */
  async upgradeInfraestrutura(
    id: number,
    novoNivelCt: number,
    novoNivelDm: number,
  ): Promise<boolean> {
    const { error } = await supabase
      .from("clubes")
      .update({
        nivel_ct: novoNivelCt,
        nivel_dm: novoNivelDm,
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
