import { Jogador } from "../types/game";
import { supabase } from "../lib/supabase";

export const jogadorService = {
  /**
   * Busca o plantel de um clube específico.
   * Agora consumindo os dados reais da tabela 'jogadores' via Supabase.
   */
  async getJogadoresByClube(clubeId: number): Promise<Jogador[]> {
    // Como o script de seed apaga e recria o clube, o ID pode não ser 1.
    // Vamos buscar dinamicamente o primeiro clube cadastrado no banco.
    const { data: clubeData } = await supabase
      .from("clubes")
      .select("id")
      .limit(1)
      .single();

    const idParaBuscar = clubeData ? clubeData.id : clubeId;

    const { data, error } = await supabase
      .from("jogadores")
      .select("*")
      .eq("clube_id", idParaBuscar);

    if (error) {
      console.error("Erro ao buscar jogadores no Supabase:", error.message);
      throw new Error("Falha ao buscar o elenco do clube no banco de dados.");
    }

    // Ordenar para garantir que titulares venham primeiro (opcional, mas ajuda na UI)
    const sortedData = (data as Jogador[]).sort((a, b) => {
      if (a.is_titular === b.is_titular) return 0;
      return a.is_titular ? -1 : 1;
    });

    return sortedData;
  },

  /**
   * Atualiza o status de escalação (titular/reserva) dos jogadores no banco de dados.
   */
  async salvarEscalacao(titularesIds: number[], reservasIds: number[]): Promise<void> {
    // 1. Definir os titulares
    if (titularesIds.length > 0) {
      const { error: errorTitulares } = await supabase
        .from("jogadores")
        .update({ is_titular: true })
        .in("id", titularesIds);

      if (errorTitulares) {
        console.error("Erro ao salvar titulares:", errorTitulares.message);
        throw new Error("Falha ao atualizar os titulares no banco de dados.");
      }
    }

    // 2. Definir os reservas
    if (reservasIds.length > 0) {
      const { error: errorReservas } = await supabase
        .from("jogadores")
        .update({ is_titular: false })
        .in("id", reservasIds);

      if (errorReservas) {
        console.error("Erro ao salvar reservas:", errorReservas.message);
        throw new Error("Falha ao atualizar os reservas no banco de dados.");
      }
    }
  }
};
