import { supabase } from '@/lib/supabase';
import { StaffMember } from '@/types/game';

export const staffService = {
  buscarMeuStaff: async (clubeId: number): Promise<StaffMember[]> => {
    const { data, error } = await supabase
      .from('membros_staff')
      .select('*')
      .eq('clube_id', clubeId);

    if (error) {
      console.error("Erro ao buscar staff do clube:", error);
      throw error;
    }

    return data || [];
  },

  buscarMercadoStaff: async (): Promise<StaffMember[]> => {
    const { data, error } = await supabase
      .from('membros_staff')
      .select('*')
      .is('clube_id', null)
      .order('nivel', { ascending: false });

    if (error) {
      console.error("Erro ao buscar mercado de staff:", error);
      throw error;
    }

    return data || [];
  },

  contratarStaff: async (staffId: number, clubeId: number, cargo: string): Promise<void> => {
    // 1. Demitir o atual (se houver) passando pra NULL
    await supabase
      .from('membros_staff')
      .update({ clube_id: null })
      .eq('clube_id', clubeId)
      .eq('cargo', cargo);

    // 2. Contratar o novo
    const { error } = await supabase
      .from('membros_staff')
      .update({ clube_id: clubeId })
      .eq('id', staffId);

    if (error) {
      throw error;
    }
  },

  demitirStaff: async (staffId: number): Promise<void> => {
    const { error } = await supabase
      .from('membros_staff')
      .update({ clube_id: null })
      .eq('id', staffId);

    if (error) {
      throw error;
    }
  }
};
