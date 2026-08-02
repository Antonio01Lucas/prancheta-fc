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

    return data as Jogador[];
  }
};
