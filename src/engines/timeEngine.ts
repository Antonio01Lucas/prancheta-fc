import { supabase } from "../lib/supabase";

export const timeEngine = {
  /**
   * Avança o jogo em X dias.
   * Todo o processamento matemático, financeiro e biológico acontece
   * diretamente e de forma atômica no banco de dados via RPC.
   */
  async advanceTime(dias: number = 1, clubeId: number = 1) {
    console.log("➡️ timeEngine.advanceTime chamou com dias:", dias);
    const { error } = await supabase.rpc('avancar_tempo', { clube_id_input: clubeId, dias: dias });

    if (error) {
      console.error("Erro ao avançar tempo na engine:", error);
      throw new Error("Falha ao processar a passagem de tempo.");
    }
    
    return true;
  }
};
