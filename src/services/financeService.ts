import { supabase } from "@/lib/supabase";
import { Clube } from "@/types/game";

// Custos exponenciais para Melhorias de CT e DM
export const UPGRADE_COSTS: Record<number, number> = {
  1: 0,
  2: 2000000,
  3: 5000000,
  4: 12000000,
  5: 30000000,
};

export const financeService = {
  /**
   * Atualiza o preço dos ingressos para o clube especificado
   */
  async updateTicketPrices(
    clubeId: number,
    prices: { geral: number; arquibancada: number; cadeira: number; camarote: number }
  ) {
    const { error } = await supabase
      .from("clubes")
      .update({ precos_ingressos: prices })
      .eq("id", clubeId);

    if (error) {
      console.error("Error updating ticket prices:", error);
      throw error;
    }
  },

  /**
   * Tenta fazer upgrade no Centro de Treinamento (CT)
   */
  async upgradeCT(clube: Clube) {
    if (clube.nivel_ct >= 5) throw new Error("CT já está no nível máximo.");

    const nextLevel = clube.nivel_ct + 1;
    const cost = UPGRADE_COSTS[nextLevel];

    if (clube.saldo_caixa < cost) {
      throw new Error("Saldo insuficiente para melhorar o CT.");
    }

    const newBalance = clube.saldo_caixa - cost;

    const { error } = await supabase
      .from("clubes")
      .update({ nivel_ct: nextLevel, saldo_caixa: newBalance })
      .eq("id", clube.id);

    if (error) {
      console.error("Error upgrading CT:", error);
      throw error;
    }

    return { nextLevel, newBalance };
  },

  /**
   * Tenta fazer upgrade no Departamento Médico (DM)
   */
  async upgradeDM(clube: Clube) {
    if (clube.nivel_dm >= 5) throw new Error("DM já está no nível máximo.");

    const nextLevel = clube.nivel_dm + 1;
    const cost = UPGRADE_COSTS[nextLevel];

    if (clube.saldo_caixa < cost) {
      throw new Error("Saldo insuficiente para melhorar o DM.");
    }

    const newBalance = clube.saldo_caixa - cost;

    const { error } = await supabase
      .from("clubes")
      .update({ nivel_dm: nextLevel, saldo_caixa: newBalance })
      .eq("id", clube.id);

    if (error) {
      console.error("Error upgrading DM:", error);
      throw error;
    }

    return { nextLevel, newBalance };
  },

  /**
   * Tenta fazer upgrade no Centro de Formação da Base
   */
  async upgradeBase(clube: Clube) {
    if (clube.nivel_base >= 5) throw new Error("A Base já está no nível máximo.");

    const nextLevel = clube.nivel_base + 1;
    const cost = UPGRADE_COSTS[nextLevel];

    if (clube.saldo_caixa < cost) {
      throw new Error("Saldo insuficiente para melhorar a infraestrutura da Base.");
    }

    const newBalance = clube.saldo_caixa - cost;

    const { error } = await supabase
      .from("clubes")
      .update({ nivel_base: nextLevel, saldo_caixa: newBalance })
      .eq("id", clube.id);

    if (error) {
      console.error("Error upgrading Base:", error);
      throw error;
    }

    return { nextLevel, newBalance };
  }
};
