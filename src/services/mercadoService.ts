import { supabase } from "../lib/supabase";
import { Jogador, Negociacao } from "../types/game";

export const mercadoService = {
  /**
   * Busca jogadores disponíveis no mercado (que não são do clube do usuário).
   */
  async buscarMercado(clubeId: number): Promise<Jogador[]> {
    const { data, error } = await supabase
      .from('jogadores')
      .select('*')
      .or(`clube_id.neq.${clubeId},clube_id.is.null`)
      .order('valor_mercado', { ascending: false, nullsFirst: false })
      .limit(50); // Limitando a 50 na UI para não travar (ou pode fazer paginação depois)
      
    if (error) throw new Error(error.message);
    return data as Jogador[];
  },

  /**
   * Envia uma proposta de transferência para o banco de dados.
   * A engine do tempo resolverá ela no futuro.
   */
  async enviarProposta(
    jogador: Jogador, 
    clubeCompradorId: number, 
    valorTransferencia: number, 
    salarioOferecido: number,
    dataAtualJogo: string
  ): Promise<void> {
    
    // Calcula a data de resposta (2 dias no jogo)
    const dataObj = new Date(dataAtualJogo);
    dataObj.setDate(dataObj.getDate() + 2);
    const dataResposta = dataObj.toISOString().split('T')[0];

    const { error } = await supabase
      .from('negociacoes')
      .insert([{
        jogador_id: jogador.id,
        clube_comprador_id: clubeCompradorId,
        clube_vendedor_id: jogador.clube_id,
        valor_transferencia: valorTransferencia,
        salario_oferecido: salarioOferecido,
        status: 'aguardando_clube',
        data_resposta: dataResposta
      }]);
      
    if (error) throw new Error(error.message);
  },

  /**
   * Busca as negociações pendentes ou concluídas do usuário.
   */
  async buscarMinhasNegociacoes(clubeId: number): Promise<Negociacao[]> {
    const { data, error } = await supabase
      .from('negociacoes')
      .select(`
        *,
        jogador:jogadores(*),
        clube_vendedor:clubes!clube_vendedor_id(*)
      `)
      .eq('clube_comprador_id', clubeId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw new Error(error.message);
    return data as Negociacao[];
  },

  /**
   * Marca uma negociação concluída como lida e limpa (opcional, pode ser usado depois).
   */
  async apagarNegociacao(id: number): Promise<void> {
    const { error } = await supabase
      .from('negociacoes')
      .delete()
      .eq('id', id);
      
    if (error) throw new Error(error.message);
  }
};
