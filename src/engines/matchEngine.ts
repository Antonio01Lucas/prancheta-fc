import { Clube, Jogador, MatchEvent, Partida } from "../types/game";

export interface MatchSimulationResult {
  partida: Omit<Partida, "id" | "created_at">;
  jogadoresPosPartida: { id: number; novaFormaFisica: number }[];
  bilheteria?: {
    publicoTotal: number;
    rendaTotal: number;
  };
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
    clube: Clube,
    isMandante: boolean,
    dataPartida: string,
    titulares: Jogador[],
    adversarioNome: string,
    adversarioOVR: number,
    auxiliarLevel: number = 0
  ): MatchSimulationResult {
    const eventos: MatchEvent[] = [];
    let golsPro = 0;
    let golsContra = 0;

    // 1. Calcula a força do nosso time com base no Estilo de Jogo
    let forcaAtaque = 0;
    let forcaDefesa = 0;

    const atkAvg = titulares.reduce((acc, p) => acc + p.finalizacao, 0) / (titulares.length || 1);
    const defAvg = titulares.reduce((acc, p) => acc + p.desarme, 0) / (titulares.length || 1);
    const criacaoAvg = titulares.reduce((acc, p) => acc + p.criacao, 0) / (titulares.length || 1);
    const staminaAvg = titulares.reduce((acc, p) => acc + p.stamina, 0) / (titulares.length || 1);

    if (clube.estilo_jogo === 'posse') {
      // Posse valoriza muito a criação (meias)
      forcaAtaque = (atkAvg + (criacaoAvg * 1.5)) / 2.5;
      forcaDefesa = defAvg; // Defesa normal
    } else if (clube.estilo_jogo === 'contra_ataque') {
      // Contra ataque valoriza stamina e velocidade (finalização)
      forcaAtaque = (atkAvg * 1.3 + staminaAvg) / 2.3;
      forcaDefesa = defAvg * 1.1; // Defesa mais postada
    } else {
      // Padrão
      forcaAtaque = (atkAvg + criacaoAvg) / 2;
      forcaDefesa = titulares.reduce((acc, p) => acc + p.desarme + (p.paredon || 0), 0) / (titulares.length || 1);
    }

    // 1.1 Modificadores de Mentalidade
    if (clube.mentalidade === 'ofensiva') {
      forcaAtaque *= 1.15;
      forcaDefesa *= 0.85;
    } else if (clube.mentalidade === 'defensiva') {
      forcaAtaque *= 0.85;
      forcaDefesa *= 1.15;
    }

    // 1.2 Modificadores de Intensidade
    let modificadorDrenagem = 1;
    if (clube.intensidade === 'alta') {
      forcaAtaque *= 1.10;
      forcaDefesa *= 1.10;
      modificadorDrenagem = 1.5; // Drena 50% mais
    } else if (clube.intensidade === 'baixa') {
      forcaAtaque *= 0.90;
      forcaDefesa *= 0.90;
      modificadorDrenagem = 0.7; // Drena 30% menos
    }

    // 1.3 Modificador do Auxiliar Técnico (Staff)
    // Nível 20 = 10% a mais de força
    if (auxiliarLevel > 0) {
      const staffBuff = 1 + (auxiliarLevel * 0.005);
      forcaAtaque *= staffBuff;
      forcaDefesa *= staffBuff;
    }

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
      const drenagemBase = 35 - (p.stamina * 0.25);
      const drenagemTotal = drenagemBase * modificadorDrenagem;
      const novaFF = Math.max(0, p.forma_fisica - drenagemTotal);
      return {
        id: p.id,
        novaFormaFisica: Number(novaFF.toFixed(2))
      };
    });

    // 4. Bilheteria (Somente se for Mandante)
    let bilheteria: { publicoTotal: number, rendaTotal: number } | undefined = undefined;

    if (isMandante) {
      // Reputação base dita o interesse inicial (Média entre os dois times, peso maior pro mandante)
      const interesse = (clube.reputacao * 0.7) + (adversarioOVR * 0.3); // 1 a 100
      const precos = clube.precos_ingressos || { geral: 30, arquibancada: 60, cadeira: 120, camarote: 300 };

      // Função para calcular setor baseado na elasticidade-preço
      const calcSetor = (percentualLotação: number, precoTicket: number, pesoPrecoIdeal: number) => {
        const lotacaoMax = Math.floor(clube.capacidade_estadio * percentualLotação);
        
        // Exemplo: Reputação 50 -> Preço Ideal Geral = 50 * 0.6 = 30
        const precoIdeal = Math.max(interesse * pesoPrecoIdeal, 10);
        
        let fatorDemanda = precoIdeal / (precoTicket || 1);
        // Teto de 1.2 (se for muito barato, no máximo lota)
        if (fatorDemanda > 1.2) fatorDemanda = 1.2;

        const ocupacao = Math.min((interesse / 100) * fatorDemanda, 1);
        const publico = Math.floor(lotacaoMax * ocupacao);
        
        return { publico, renda: publico * precoTicket };
      };

      const geral = calcSetor(0.40, precos.geral, 0.6); // Popular, mais elástico
      const arq = calcSetor(0.30, precos.arquibancada, 1.2); 
      const cad = calcSetor(0.20, precos.cadeira, 2.5);
      const cam = calcSetor(0.10, precos.camarote, 6.0); // Camarote, muito inelástico

      const sociosAtivos = Math.floor(clube.socios_torcedores * (interesse / 100));

      const publicoTotal = geral.publico + arq.publico + cad.publico + cam.publico + sociosAtivos;
      const rendaTotal = geral.renda + arq.renda + cad.renda + cam.renda; // Sócios não pagam ingresso solto, pagam mensalidade

      bilheteria = { publicoTotal, rendaTotal };

      eventos.push({
        minuto: 90,
        tipo: "info",
        mensagem: `Público Pagante: ${publicoTotal.toLocaleString()} torcedores. Renda: € ${rendaTotal.toLocaleString()}`
      });
    }

    return {
      partida: {
        clube_id: clube.id,
        adversario_nome: adversarioNome,
        gols_pro: golsPro,
        gols_contra: golsContra,
        data_partida: dataPartida,
        eventos_json: eventos
      },
      jogadoresPosPartida,
      bilheteria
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
