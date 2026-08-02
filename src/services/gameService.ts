import { GameState } from "../types/game";
import { supabase } from "../lib/supabase";

export const gameService = {
  async getGameState(): Promise<GameState> {
    const { data, error } = await supabase
      .from("game_state")
      .select("*")
      .eq("id", 1)
      .single();

    if (error) {
      console.error("Erro ao buscar game_state:", error.message);
      throw new Error("Falha ao buscar o estado do jogo.");
    }
    return data as GameState;
  },

  async updateGameState(newState: Partial<GameState>): Promise<GameState> {
    const { data, error } = await supabase
      .from("game_state")
      .update(newState)
      .eq("id", 1)
      .select()
      .single();

    if (error) {
      console.error("Erro ao atualizar game_state:", error.message);
      throw new Error("Falha ao atualizar o estado do jogo.");
    }
    return data as GameState;
  }
};
