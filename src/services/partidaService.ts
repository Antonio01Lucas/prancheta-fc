import { Partida } from "../types/game";
import { supabase } from "../lib/supabase";

export const partidaService = {
  /**
   * Salva o histórico de uma partida no banco de dados.
   */
  async salvarPartida(partida: Partida): Promise<Partida> {
    const { data, error } = await supabase
      .from("partidas")
      .insert([partida])
      .select()
      .single();

    if (error) {
      console.error("Erro ao salvar partida no Supabase:", error.message);
      throw new Error("Falha ao salvar o histórico da partida.");
    }

    return data as Partida;
  }
};
