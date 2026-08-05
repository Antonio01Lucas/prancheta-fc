import { Jogador } from "../../types/game";

/**
 * Utilitários unificados para lidar com as matemáticas de jogadores.
 */

/**
 * Calcula o "Overall" (Média Geral) visível de um jogador de linha.
 */
export function calculateOVR(jogador: Jogador): number {
  if (jogador.posicao === 'GR') {
    // Para goleiro, pesa mais defesa e atributos próprios
    return Math.round(
      ((jogador.paredon || 50) * 2 + (jogador.saida || 50) + jogador.desarme + jogador.criacao) / 5
    );
  }
  
  return Math.round(
    (jogador.criacao + jogador.finalizacao + jogador.desarme + jogador.drible + jogador.jogo_aereo) / 5
  );
}

/**
 * Retorna uma formatação legível para o valor monetário.
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'EUR' }).format(value);
}
