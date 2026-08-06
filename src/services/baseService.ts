import { supabase } from '@/lib/supabase';
import { Jogador } from '../types/game';

export const baseService = {
  // Buscar os 26 jogadores da base (is_base = true) do clube
  buscarBase: async (clubeId: number): Promise<Jogador[]> => {
    const { data, error } = await supabase
      .from('jogadores')
      .select('*')
      .eq('clube_id', clubeId)
      .eq('is_base', true)
      .order('potencial_oculto', { ascending: false });

    if (error) {
      console.error("Erro ao buscar jogadores da base:", error);
      throw error;
    }

    return data || [];
  },

  // Busca o nível de instalação da base
  buscarNivelBase: async (clubeId: number): Promise<number> => {
    const { data, error } = await supabase
      .from('clubes')
      .select('nivel_base')
      .eq('id', clubeId)
      .single();

    if (error) throw error;
    return data.nivel_base;
  },

  // Melhorar instalação da base (custa caro, igual CT/DM)
  melhorarBase: async (clubeId: number, custo: number): Promise<void> => {
    const { error: err1 } = await supabase.rpc('adicionar_saldo', {
      clube_id: clubeId,
      valor: -custo
    });

    if (err1) throw err1;

    // Aumenta em 1 o nivel
    const { data: clube } = await supabase.from('clubes').select('nivel_base').eq('id', clubeId).single();
    if (clube) {
      const { error: err2 } = await supabase.from('clubes').update({ nivel_base: clube.nivel_base + 1 }).eq('id', clubeId);
      if (err2) throw err2;
    }
  },

  // Promover jogador ao profissional
  promoverJogador: async (jogadorId: number, clubeId: number, salarioInicial: number): Promise<void> => {
    // Para promover: is_base = false, salario = x, valor_mercado multiplica
    const { error } = await supabase
      .from('jogadores')
      .update({
        is_base: false,
        salario_semanal: salarioInicial
      })
      .eq('id', jogadorId)
      .eq('clube_id', clubeId); // Segurança extra

    if (error) throw error;
  }
};
