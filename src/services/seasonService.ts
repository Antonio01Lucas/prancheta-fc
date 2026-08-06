import { supabase } from '@/lib/supabase';

// Nomes de times para NPCs que sobem da série B
const npcNamesPool = [
  "Vitória Virtual", "Juventude Virtual", "Criciúma Virtual", "Atlético Goianiense Virtual",
  "Ponte Preta Virtual", "Guarani Virtual", "Náutico Virtual", "Santa Cruz Virtual",
  "Vila Nova Virtual", "CRB Virtual", "Sampaio Corrêa Virtual", "Novorizontino Virtual"
];

export const seasonService = {
  
  verificarFimTemporada: async (campeonatoId: number): Promise<boolean> => {
    // Conta quantos jogos faltam serem jogados
    const { count, error } = await supabase
      .from('calendario')
      .select('*', { count: 'exact', head: true })
      .eq('campeonato_id', campeonatoId)
      .eq('jogada', false);

    if (error) {
      console.error("Erro ao verificar calendário:", error);
      return false;
    }

    return count === 0;
  },

  viradaTemporada: async (campeonatoId: number, currentUserId: number): Promise<void> => {
    console.log("Iniciando Virada de Temporada para o campeonato:", campeonatoId);

    // 1. Obter a classificação final (do pior para o melhor, para facilitar o Z4)
    const { data: classificacao } = await supabase
      .from('classificacao')
      .select('id, clube_id')
      .eq('campeonato_id', campeonatoId)
      .order('pontos', { ascending: true }) // Os piores vêm primeiro
      .order('vitorias', { ascending: true })
      .order('saldo_gols', { ascending: true })
      .order('gols_pro', { ascending: true });

    if (!classificacao || classificacao.length !== 20) {
      throw new Error("Classificação inválida. Não há 20 times.");
    }

    // Identificar o Z4 (Os 4 piores)
    const rebaixados = classificacao.slice(0, 4);
    
    // Se o player estiver no Z4, ele seria rebaixado, o que daria "Game Over" na V1 (já que não tem série B).
    // Por enquanto, vamos poupar o player ou só aplicar "Game Over".
    const isPlayerRebaixado = rebaixados.find(c => c.clube_id === currentUserId);
    if (isPlayerRebaixado) {
      // TODO: Tratar Game Over. Para a MVP, ele não é rebaixado forçadamente, vamos só pegar o 5º pior.
      // Ou apenas não rebaixá-lo, mas rebaixar NPCs.
      // Vou simplificar: filtra o player, rebaixa apenas NPCs.
    }
    
    // Filtra para garantir que só rebaixamos NPCs
    const npcsRebaixados = rebaixados.filter(c => c.clube_id !== currentUserId).slice(0, 4);

    // 2. Rebaixamento / Acesso (Alterar Nomes, Reputação, Zerar Elenco)
    for (const rebaixado of npcsRebaixados) {
      // Sorteia um novo nome
      const novoNome = npcNamesPool[Math.floor(Math.random() * npcNamesPool.length)];
      
      // Atualiza clube
      await supabase
        .from('clubes')
        .update({
          nome: novoNome,
          reputacao: Math.floor(Math.random() * 20) + 30, // Reputação menor (30-50)
          saldo_caixa: 1000000 // Injeção de caixa de cota de TV da Série A
        })
        .eq('id', rebaixado.clube_id);
        
      // O ideal seria zerar o elenco e comprar novos, mas para simplificar
      // vamos apenas recuperar a stamina do elenco todo no passo de férias.
    }

    // 3. Atualizar Tabela Campeonato (Temporada + 1)
    const { data: campeonatoAtual } = await supabase
      .from('campeonatos')
      .select('temporada')
      .eq('id', campeonatoId)
      .single();

    const novaTemporada = (campeonatoAtual?.temporada || 2024) + 1;

    await supabase
      .from('campeonatos')
      .update({
        temporada: novaTemporada,
        rodada_atual: 1
      })
      .eq('id', campeonatoId);

    // 4. Zerar a Classificação (Update em massa)
    await supabase
      .from('classificacao')
      .update({
        pontos: 0,
        jogos: 0,
        vitorias: 0,
        empates: 0,
        derrotas: 0,
        gols_pro: 0,
        gols_contra: 0,
        saldo_gols: 0
      })
      .eq('campeonato_id', campeonatoId);

    // 5. Apagar calendário antigo e Gerar Novo
    await supabase.from('calendario').delete().eq('campeonato_id', campeonatoId);
    
    await seasonService.gerarNovoCalendario(campeonatoId, novaTemporada);

    // 6. Avanço no Tempo (Férias e Fornada Anual)
    // Atualizar a data do game_state para 1º de Janeiro do ano seguinte
    const novaData = `${novaTemporada}-01-01T12:00:00Z`;
    await supabase.from('game_state').update({ data_atual: novaData }).eq('id', 1);

    // Rodar fornada (RPC)
    await supabase.rpc('fornada_anual', { data_simulada: novaData });

    // Recuperar 100% da Stamina de todos os jogadores (Férias)
    await supabase.rpc('recuperar_ferias'); // precisaremos criar essa RPC

  },

  gerarNovoCalendario: async (campeonatoId: number, ano: number) => {
    // Obter todos os times
    const { data: clubes } = await supabase.from('classificacao').select('clube_id').eq('campeonato_id', campeonatoId);
    if (!clubes) return;
    
    const clubesIds = clubes.map(c => c.clube_id);
    const calendarInserts = [];
    
    const rodadasTurno = 19;
    const jogosPorRodada = 10;
    
    // Data base inicial: Primeiro sábado útil de Abril do novo ano.
    // Simplificando, usaremos 05 de Abril
    let currentBaseDate = new Date(`${ano}-04-05T12:00:00Z`); 
    
    for (let rodada = 1; rodada <= rodadasTurno; rodada++) {
      const slotOffsets = [4, 4, 6.5, 6.5, 23, 23, 28, 28, 30.5, 30.5]; 
      
      for (let i = 0; i < jogosPorRodada; i++) {
        let mandante = clubesIds[i];
        let visitante = clubesIds[clubesIds.length - 1 - i];
        
        if (rodada % 2 === 0) {
          const temp = mandante;
          mandante = visitante;
          visitante = temp;
        }

        const matchDate = new Date(currentBaseDate.getTime() + slotOffsets[i] * 60 * 60 * 1000);

        calendarInserts.push({
          campeonato_id: campeonatoId,
          rodada: rodada,
          clube_mandante_id: mandante,
          clube_visitante_id: visitante,
          data_partida: matchDate.toISOString(),
          jogada: false
        });

        const matchDateVolta = new Date(matchDate.getTime() + 19 * 7 * 24 * 60 * 60 * 1000);
        calendarInserts.push({
          campeonato_id: campeonatoId,
          rodada: rodada + 19,
          clube_mandante_id: visitante,
          clube_visitante_id: mandante,
          data_partida: matchDateVolta.toISOString(),
          jogada: false
        });
      }

      const last = clubesIds.pop();
      if (last) {
        clubesIds.splice(1, 0, last);
      }
      currentBaseDate = new Date(currentBaseDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    }

    // Insert em Chunks
    for (let i = 0; i < calendarInserts.length; i += 100) {
      const chunk = calendarInserts.slice(i, i + 100);
      await supabase.from('calendario').insert(chunk);
    }
  }

};
