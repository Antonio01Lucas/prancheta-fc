import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Carregar variáveis de ambiente
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

// Nomes de times para NPCs
const npcNames = [
  "Flamengo Virtual", "Palmeiras Virtual", "São Paulo Virtual", 
  "Corinthians Virtual", "Fluminense Virtual", "Grêmio Virtual",
  "Internacional Virtual", "Atlético Mineiro Virtual", "Cruzeiro Virtual",
  "Vasco Virtual", "Botafogo Virtual", "Santos Virtual",
  "Athletico Paranaense Virtual", "Bahia Virtual", "Fortaleza Virtual",
  "Ceará Virtual", "Sport Virtual", "Coritiba Virtual", "Goiás Virtual"
];

async function run() {
  console.log("Iniciando Seed da Liga...");

  try {
    // 1. Obter o time do jogador
    const { data: playerClub } = await supabase.from('clubes').select('id, nome').eq('nome', 'Prancheta F.C.').single();
    if (!playerClub) {
      throw new Error("Time principal (Prancheta F.C.) não encontrado. Execute o seed inicial primeiro.");
    }

    // 2. Limpar campeonatos (vai deletar em cascata o calendário e a classificação)
    console.log("Limpando dados antigos da liga...");
    await supabase.from('campeonatos').delete().neq('id', -1);
    
    // Limpar NPCs antigos se houver
    await supabase.from('clubes').delete().neq('id', playerClub.id);

    // 3. Inserir NPCs
    console.log("Inserindo NPCs...");
    const npcInserts = npcNames.map(nome => ({
      nome,
      divisao: 'A',
      orcamento_transferencia: 1000000,
      folha_salarial_atual: 0,
      folha_salarial_maxima: 2000000,
      em_recuperacao_judicial: false,
      nivel_ct: Math.floor(Math.random() * 3) + 2,
      nivel_dm: Math.floor(Math.random() * 3) + 2,
      cor_primaria: '#' + Math.floor(Math.random()*16777215).toString(16),
      cor_secundaria: '#000000',
      reputacao: Math.floor(Math.random() * 40) + 40 // reputação entre 40 e 80
    }));

    const { data: insertedNPCs, error: npcError } = await supabase.from('clubes').insert(npcInserts).select('id, nome');
    if (npcError) throw npcError;

    const allClubs = [playerClub, ...(insertedNPCs || [])];
    if (allClubs.length !== 20) throw new Error("Número de clubes diferente de 20.");

    // 4. Criar Campeonato
    console.log("Criando Campeonato...");
    const { data: campeonato, error: campError } = await supabase.from('campeonatos').insert({
      nome: 'Brasileirão Virtual 2024',
      temporada: 2024,
      rodada_atual: 1
    }).select('id').single();
    if (campError) throw campError;

    // 5. Classificação Inicial (0 pontos para todos)
    console.log("Inicializando Classificação...");
    const classInserts = allClubs.map(c => ({
      campeonato_id: campeonato.id,
      clube_id: c.id
    }));
    await supabase.from('classificacao').insert(classInserts);

    // 6. Gerar Calendário (Round-Robin de 38 rodadas)
    console.log("Gerando tabela de jogos (Round-Robin)...");
    const calendarInserts = [];
    const clubesIds = allClubs.map(c => c.id);
    
    // 20 times = 19 rodadas no turno, 19 no returno
    const rodadasTurno = 19;
    const jogosPorRodada = 10;
    
    // Data base inicial: 2024-07-06 16:00 (Sábado)
    // Vamos avançar as semanas.
    let currentBaseDate = new Date('2024-07-06T12:00:00Z'); 
    
    for (let rodada = 1; rodada <= rodadasTurno; rodada++) {
      // Horários do final de semana (offsets em horas a partir do Sábado 12:00)
      // Ex: Sab 16h (+4h), Sab 18h30 (+6.5h), Dom 11h (+23h), Dom 16h (+28h), Dom 18h30 (+30.5h)
      // Vamos espalhar 10 jogos por esses slots. 2 slots no Sab, 3 no Dom. (Faremos 2 jogos em cada slot para dar 10).
      const slotOffsets = [4, 4, 6.5, 6.5, 23, 23, 28, 28, 30.5, 30.5]; 
      
      for (let i = 0; i < jogosPorRodada; i++) {
        let mandante = clubesIds[i];
        let visitante = clubesIds[clubesIds.length - 1 - i];
        
        // Alternar mando de campo nas rodadas pares/ímpares
        if (rodada % 2 === 0) {
          const temp = mandante;
          mandante = visitante;
          visitante = temp;
        }

        const matchDate = new Date(currentBaseDate.getTime() + slotOffsets[i] * 60 * 60 * 1000);

        // Jogo de Ida
        calendarInserts.push({
          campeonato_id: campeonato.id,
          rodada: rodada,
          clube_mandante_id: mandante,
          clube_visitante_id: visitante,
          data_partida: matchDate.toISOString(),
          jogada: false
        });

        // Jogo de Volta (Adiciona 19 rodadas, data base + 19 semanas)
        const matchDateVolta = new Date(matchDate.getTime() + 19 * 7 * 24 * 60 * 60 * 1000);
        calendarInserts.push({
          campeonato_id: campeonato.id,
          rodada: rodada + 19,
          clube_mandante_id: visitante,
          clube_visitante_id: mandante,
          data_partida: matchDateVolta.toISOString(),
          jogada: false
        });
      }

      // Rodar os times (Round Robin)
      // O primeiro time (indice 0) fica fixo. O resto roda.
      const last = clubesIds.pop();
      if (last) {
        clubesIds.splice(1, 0, last);
      }
      
      // Avançar uma semana na data base para a próxima rodada
      currentBaseDate = new Date(currentBaseDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    }

    console.log("Inserindo 380 partidas na tabela de calendário...");
    // Inserir em chunks de 100 para evitar timeout do Postgrest
    for (let i = 0; i < calendarInserts.length; i += 100) {
      const chunk = calendarInserts.slice(i, i + 100);
      const { error: calError } = await supabase.from('calendario').insert(chunk);
      if (calError) throw calError;
    }

    console.log("Seed da Liga concluído com sucesso! 🚀");
  } catch (error) {
    console.error("Erro ao rodar o seed:", error);
  }
}

run();
