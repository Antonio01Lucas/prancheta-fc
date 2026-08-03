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
   * Atualiza o status de escalação e a posição tática no banco de dados.
   */
  async salvarEscalacao(
    titulares: { id: number; posicao_x?: number | null; posicao_y?: number | null }[], 
    reservasIds: number[]
  ): Promise<void> {
    
    // 1. Atualizar titulares (cada um pode ter uma posição única, então atualizamos um a um)
    if (titulares.length > 0) {
      const updatePromises = titulares.map(titular => 
        supabase
          .from("jogadores")
          .update({ 
            is_titular: true, 
            posicao_x: titular.posicao_x || null, 
            posicao_y: titular.posicao_y || null 
          })
          .eq("id", titular.id)
      );

      const results = await Promise.all(updatePromises);
      
      const hasError = results.some(r => r.error);
      if (hasError) {
        console.error("Erro ao salvar titulares:", results.find(r => r.error)?.error?.message);
        throw new Error("Falha ao atualizar os titulares e suas posições.");
      }
    }

    // 2. Definir os reservas (limpar posição X e Y)
    if (reservasIds.length > 0) {
      const { error: errorReservas } = await supabase
        .from("jogadores")
        .update({ 
          is_titular: false,
          posicao_x: null,
          posicao_y: null
        })
        .in("id", reservasIds);

      if (errorReservas) {
        console.error("Erro ao salvar reservas:", errorReservas.message);
        throw new Error("Falha ao atualizar os reservas no banco de dados.");
      }
    }
  },

  /**
   * Atualiza a forma física dos jogadores após uma partida.
   */
  async salvarFadigaPartida(jogadoresPosPartida: { id: number; novaFormaFisica: number }[]): Promise<void> {
    if (jogadoresPosPartida.length === 0) return;

    const updatePromises = jogadoresPosPartida.map(p => 
      supabase
        .from("jogadores")
        .update({ forma_fisica: p.novaFormaFisica })
        .eq("id", p.id)
    );

    const results = await Promise.all(updatePromises);
    const hasError = results.some(r => r.error);
    
    if (hasError) {
      console.error("Erro ao atualizar fadiga:", results.find(r => r.error)?.error?.message);
      throw new Error("Falha ao atualizar a fadiga pós-jogo.");
    }
  }
};
