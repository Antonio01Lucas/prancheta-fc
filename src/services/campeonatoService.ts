import { supabase } from "../lib/supabase";

export const campeonatoService = {
  async getClassificacao() {
    // Busca a classificação com os dados do clube
    const { data, error } = await supabase
      .from('classificacao')
      .select(`
        *,
        clube:clubes ( id, nome, cor_primaria, cor_secundaria ),
        campeonato:campeonatos ( temporada )
      `)
      .order('pontos', { ascending: false })
      .order('vitorias', { ascending: false })
      .order('saldo_gols', { ascending: false });

    if (error) {
      console.error("Erro ao buscar classificação:", error);
      throw error;
    }
    return data;
  },

  async getCalendarioRodada(rodada: number) {
    const { data, error } = await supabase
      .from('calendario')
      .select(`
        *,
        mandante:clubes!calendario_clube_mandante_id_fkey ( id, nome, cor_primaria, cor_secundaria, reputacao ),
        visitante:clubes!calendario_clube_visitante_id_fkey ( id, nome, cor_primaria, cor_secundaria, reputacao )
      `)
      .eq('rodada', rodada)
      .order('data_partida', { ascending: true });

    if (error) {
      console.error("Erro ao buscar calendário:", error);
      throw error;
    }
    return data;
  },

  async getPartidasPendentesNPC(dataAtual: string) {
    // Pega todas as partidas marcadas para datas menores ou iguais a dataAtual
    // que ainda não foram jogadas. E que NÃO envolvam o time do jogador (NPC vs NPC)
    
    // Obter o clube do jogador
    const { data: playerClub } = await supabase.from('clubes').select('id').eq('nome', 'Prancheta F.C.').single();
    if (!playerClub) return [];

    // 'data_partida' is a timestamp. dataAtual is 'YYYY-MM-DD'. We check if date(data_partida) <= dataAtual
    const { data, error } = await supabase
      .from('calendario')
      .select(`
        *,
        mandante:clubes!calendario_clube_mandante_id_fkey ( id, nome, reputacao ),
        visitante:clubes!calendario_clube_visitante_id_fkey ( id, nome, reputacao )
      `)
      .eq('jogada', false)
      .lte('data_partida', dataAtual + 'T23:59:59Z')
      .neq('clube_mandante_id', playerClub.id)
      .neq('clube_visitante_id', playerClub.id);

    if (error) {
      console.error("Erro ao buscar partidas pendentes NPC:", error);
      throw error;
    }
    return data;
  },

  async atualizarResultadoPartida(
    calendarioId: number, 
    golsMandante: number, 
    golsVisitante: number, 
    campeonatoId: number,
    mandanteId: number,
    visitanteId: number
  ) {
    // 1. Atualizar a tabela calendário
    const { error: calError } = await supabase
      .from('calendario')
      .update({
        jogada: true,
        gols_mandante: golsMandante,
        gols_visitante: golsVisitante
      })
      .eq('id', calendarioId);

    if (calError) throw calError;

    // 2. Atualizar a classificação (Mandante)
    let ptsMandante = 0, ptsVisitante = 0;
    let vitMandante = 0, vitVisitante = 0;
    let empMandante = 0, empVisitante = 0;
    let derMandante = 0, derVisitante = 0;

    if (golsMandante > golsVisitante) {
      ptsMandante = 3; vitMandante = 1; derVisitante = 1;
    } else if (golsVisitante > golsMandante) {
      ptsVisitante = 3; vitVisitante = 1; derMandante = 1;
    } else {
      ptsMandante = 1; ptsVisitante = 1;
      empMandante = 1; empVisitante = 1;
    }

    // Como RPC é melhor para isso, vamos usar uma função RPC ou update manual no client
    // Update Mandante
    const { data: classMandante } = await supabase.from('classificacao')
      .select('*').eq('campeonato_id', campeonatoId).eq('clube_id', mandanteId).single();
    
    if (classMandante) {
      await supabase.from('classificacao').update({
        jogos: classMandante.jogos + 1,
        pontos: classMandante.pontos + ptsMandante,
        vitorias: classMandante.vitorias + vitMandante,
        empates: classMandante.empates + empMandante,
        derrotas: classMandante.derrotas + derMandante,
        gols_pro: classMandante.gols_pro + golsMandante,
        gols_contra: classMandante.gols_contra + golsVisitante,
        saldo_gols: (classMandante.gols_pro + golsMandante) - (classMandante.gols_contra + golsVisitante)
      }).eq('id', classMandante.id);
    }

    // Update Visitante
    const { data: classVisitante } = await supabase.from('classificacao')
      .select('*').eq('campeonato_id', campeonatoId).eq('clube_id', visitanteId).single();

    if (classVisitante) {
      await supabase.from('classificacao').update({
        jogos: classVisitante.jogos + 1,
        pontos: classVisitante.pontos + ptsVisitante,
        vitorias: classVisitante.vitorias + vitVisitante,
        empates: classVisitante.empates + empVisitante,
        derrotas: classVisitante.derrotas + derVisitante,
        gols_pro: classVisitante.gols_pro + golsVisitante,
        gols_contra: classVisitante.gols_contra + golsMandante,
        saldo_gols: (classVisitante.gols_pro + golsVisitante) - (classVisitante.gols_contra + golsMandante)
      }).eq('id', classVisitante.id);
    }
  }
};
