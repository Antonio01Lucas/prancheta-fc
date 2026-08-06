import { supabase } from "../lib/supabase";
import { campeonatoService } from "../services/campeonatoService";
import { matchEngine } from "./matchEngine";

export const timeEngine = {
  /**
   * Avança o jogo em X dias.
   * Todo o processamento matemático, financeiro e biológico acontece
   * diretamente e de forma atômica no banco de dados via RPC.
   */
  async advanceTime(dias: number = 1, clubeId: number = 1) {
    console.log("➡️ timeEngine.advanceTime chamou com dias:", dias);
    
    // 1. Avança no DB
    const { error } = await supabase.rpc('avancar_tempo', { clube_id_input: clubeId, dias: dias });

    if (error) {
      console.error("Erro ao avançar tempo na engine:", error);
      console.error("Detalhes do erro:", error.message || error.details || error.hint || String(error));
      throw new Error("Falha ao processar a passagem de tempo: " + (error.message || String(error)));
    }
    
    // 2. Após avançar o tempo, buscamos o novo data_atual
    const { data: state } = await supabase.from('game_state').select('data_atual').eq('id', 1).single();
    
    if (state) {
      // 3. Processar partidas NPC pendentes (até a data atual)
      const pendentes = await campeonatoService.getPartidasPendentesNPC(state.data_atual);
      if (pendentes && pendentes.length > 0) {
        console.log(`Processando ${pendentes.length} partidas NPC...`);
        for (const p of pendentes) {
          // Simulador Silencioso NPC vs NPC
          const result = matchEngine.simulateNPCMatch(
            p.mandante.nome,
            p.mandante.reputacao,
            p.visitante.nome,
            p.visitante.reputacao
          );
          
          await campeonatoService.atualizarResultadoPartida(
            p.id,
            result.golsMandante,
            result.golsVisitante,
            p.campeonato_id,
            p.clube_mandante_id,
            p.clube_visitante_id
          );
        }
        console.log("Partidas NPC processadas com sucesso.");
      }
    }
    
    return true;
  }
};
