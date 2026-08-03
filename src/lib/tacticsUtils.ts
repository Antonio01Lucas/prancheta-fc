import { Jogador, PosicaoAtleta } from "../types/game";

export interface PlottedPlayer extends Jogador {
  x: number; // Porcentagem Left (0 a 100)
  y: number; // Porcentagem Top (0 a 100)
}

function getBaseY(pos: PosicaoAtleta): number {
  switch (pos) {
    case "GR": return 90; // Defesa baixa (Nosso gol)
    case "DC": 
    case "LE": 
    case "LD": return 75; // Linha de Zaga
    case "MC": 
    case "ME": 
    case "MD": return 55; // Linha de Meio
    case "AM": return 35; // Meia Ofensivo
    case "PT": 
    case "PL": return 15; // Linha de Ataque
    default: return 50;
  }
}

/**
 * Organiza e distribui os jogadores em um campo virtual vertical.
 * Baseia-se na altura (Y) de suas posições e distribui uniformemente a largura (X).
 */
export function plotPlayersOnPitch(players: Jogador[]): PlottedPlayer[] {
  const plotted: PlottedPlayer[] = [];
  
  // Agrupar jogadores pela linha de campo (Y)
  const groups: Record<number, Jogador[]> = {};
  
  players.forEach(p => {
    const y = getBaseY(p.posicao);
    if (!groups[y]) groups[y] = [];
    groups[y].push(p);
  });

  // Distribuir no eixo X (Horizontal)
  Object.keys(groups).forEach(yStr => {
    const y = Number(yStr);
    const group = groups[y];
    
    // Ordenações Inteligentes por linha para fazer sentido tático
    if (y === 75) {
        // Defesa: Laterais Esquerdos <- Zagueiros -> Laterais Direitos
        group.sort((a, b) => {
            const orderA = a.posicao === 'LE' ? 1 : a.posicao === 'DC' ? 2 : 3;
            const orderB = b.posicao === 'LE' ? 1 : b.posicao === 'DC' ? 2 : 3;
            return orderA - orderB;
        });
    } else if (y === 55 || y === 35) {
         // Meio: Meias Esquerdos <- Centrais -> Meias Direitos
         group.sort((a, b) => {
            const orderA = a.posicao === 'ME' ? 1 : (a.posicao === 'MC' || a.posicao === 'AM') ? 2 : 3;
            const orderB = b.posicao === 'ME' ? 1 : (b.posicao === 'MC' || b.posicao === 'AM') ? 2 : 3;
            return orderA - orderB;
        });
    }

    const count = group.length;
    group.forEach((player, index) => {
      // Se o jogador tiver posições salvas (posicao_x e posicao_y), usamos elas.
      // Caso contrário, calculamos a posição padrão.
      const hasCustomPosition = player.posicao_x != null && player.posicao_y != null;
      
      const x = hasCustomPosition ? player.posicao_x! : (count === 1 ? 50 : 15 + (70 / (count - 1)) * index);
      const computedY = hasCustomPosition ? player.posicao_y! : y;
      
      plotted.push({
        ...player,
        x,
        y: computedY
      });
    });
  });

  return plotted;
}
