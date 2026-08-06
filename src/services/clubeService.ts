import { Clube } from "../types/game";
import { supabase } from "../lib/supabase";

export const clubeService = {
  /**
   * Busca o primeiro clube disponível no banco de dados.
   * Ideal para esta fase onde gerenciamos apenas 1 clube por vez.
   */
  async getClube(): Promise<Clube> {
    const { data, error } = await supabase
      .from("clubes")
      .select("*")
      .eq('nome', 'Prancheta F.C.')
      .single();

    if (error) {
      console.error("Erro ao buscar clube no Supabase:", error.message);
      throw new Error("Falha ao buscar os dados do clube.");
    }

    return data as Clube;
  }
};
