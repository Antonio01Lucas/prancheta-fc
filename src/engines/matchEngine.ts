import { Jogador, MatchEvent, Partida } from "../types/game";

export interface MatchSimulationResult {
  partida: Omit<Partida, "id" | "created_at">;
  jogadoresPosPartida: { id: number; novaFormaFisica: number }[];
}

/**
 * Função utilitária para buscar um jogador aleatório ponderado por algum atributo
 */
function pickPlayerByAttribute(players: Jogador[], attribute: keyof Jogador): Jogador | null {
  if (players.length === 0) return null;
  const total = players.reduce((sum, p) => sum + (Number(p[attribute]) || 0), 0);
  if (total === 0) return players[Math.floor(Math.random() * players.length)];
  
  let random = Math.random() * total;
  for (const p of players) {
    random -= (Number(p[attribute]) || 0);
    if (random <= 0) return p;
  }
  return players[players.length - 1];
}

/**
 * Motor de Simulação de Partidas (Coração do Jogo)
 */
export const matchEngine = {
  simulateMatch(
    clubeId: number,
    dataPartida: string,
    titulares: Jogador[],
    adversarioNome: string,
    adversarioOVR: number
  ): MatchSimulationResult {
    const eventos: MatchEvent[] = [];
    let golsPro = 0;
    let golsContra = 0;

    // 1. Calcula a força do nosso time
    // Para simplificar, pegamos a média de atributos chave
    const forcaAtaque = titulares.reduce((acc, p) => acc + p.finalizacao + p.criacao, 0) / (titulares.length || 1);
    const forcaDefesa = titulares.reduce((acc, p) => acc + p.desarme + (p.paredon || 0), 0) / (titulares.length || 1);

    eventos.push({
      minuto: 0,
      tipo: "info",
      mensagem: `Apita o árbitro! Começa o jogo entre Prancheta F.C. e ${adversarioNome}.`
    });

    // 2. Loop de 1 a 90 minutos
    for (let minuto = 1; minuto <= 90; minuto++) {
      const chanceEvento = Math.random();

      // Chance de gol do nosso time (baseado na Força de Ataque vs OVR Adversário)
      // Ajuste mágico para dar mais ou menos ~3-5 eventos de gol por jogo
      const chanceGolPro = (forcaAtaque / (adversarioOVR * 2)) * 0.03; 
      const chanceGolContra = (adversarioOVR / (forcaDefesa * 2)) * 0.03;

      if (chanceEvento < chanceGolPro) {
        golsPro++;
        const autorGol = pickPlayerByAttribute(titulares, "finalizacao");
        eventos.push({
          minuto,
          tipo: "gol_pro",
          jogador_id: autorGol?.id,
          mensagem: `GOL DO PRANCHETA F.C.! ${autorGol?.nome} manda para o fundo das redes!`
        });
      } else if (chanceEvento < chanceGolPro + chanceGolContra) {
        golsContra++;
        eventos.push({
          minuto,
          tipo: "gol_contra",
          mensagem: `GOL DO ${adversarioNome.toUpperCase()}! A defesa vacilou.`
        });
      } else if (chanceEvento < 0.05) {
        // Chance genérica de cartão amarelo
        const amarelado = pickPlayerByAttribute(titulares, "desarme");
        eventos.push({
          minuto,
          tipo: "cartao_amarelo",
          jogador_id: amarelado?.id,
          mensagem: `Cartão amarelo para ${amarelado?.nome} por falta dura.`
        });
      }
    }

    eventos.push({
      minuto: 90,
      tipo: "info",
      mensagem: `Fim de papo! O árbitro encerra a partida. Placar Final: Prancheta F.C. ${golsPro} x ${golsContra} ${adversarioNome}.`
    });

    // 3. Desgaste Físico
    // Uma partida drena de 10% a 25% dependendo da stamina do jogador.
    const jogadoresPosPartida = titulares.map(p => {
      // Stamina 99 = drena ~10%. Stamina 50 = drena ~25%.
      const drenagem = 35 - (p.stamina * 0.25);
      const novaFF = Math.max(0, p.forma_fisica - drenagem);
      return {
        id: p.id,
        novaFormaFisica: Number(novaFF.toFixed(2))
      };
    });

    return {
      partida: {
        clube_id: clubeId,
        adversario_nome: adversarioNome,
        gols_pro: golsPro,
        gols_contra: golsContra,
        data_partida: dataPartida,
        eventos_json: eventos
      },
      jogadoresPosPartida
    };
  },

  /**
   * Motor de Simulação para Partidas entre dois NPCs
   * Utiliza a mesma probabilidade matemática baseada no OVR, mas de forma simplificada
   * sem envolver os jogadores individuais, para rodar silenciosamente.
   */
  simulateNPCMatch(
    mandanteNome: string,
    mandanteOVR: number,
    visitanteNome: string,
    visitanteOVR: number
  ): { golsMandante: number, golsVisitante: number } {
    let golsMandante = 0;
    let golsVisitante = 0;

    for (let minuto = 1; minuto <= 90; minuto++) {
      const chanceEvento = Math.random();

      // Mesma fórmula: (Minha Força / (Força do Outro * 2)) * 0.03
      const chanceGolMandante = (mandanteOVR / (visitanteOVR * 2)) * 0.03;
      const chanceGolVisitante = (visitanteOVR / (mandanteOVR * 2)) * 0.03;

      if (chanceEvento < chanceGolMandante) {
        golsMandante++;
      } else if (chanceEvento < chanceGolMandante + chanceGolVisitante) {
        golsVisitante++;
      }
    }

    return { golsMandante, golsVisitante };
  }
};
