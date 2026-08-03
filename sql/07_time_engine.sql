-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DA ENGINE BIOLÓGICA (PASSAGEM DE TEMPO)
-- =========================================================================

-- (Migração de semanas_lesado para dias_lesado já foi concluída)
-- 1. Criação da função RPC que o cliente chamará para avançar X dias
CREATE OR REPLACE FUNCTION avancar_tempo(clube_id_input INT, dias INT DEFAULT 1)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    folha_atual NUMERIC(12,2);
    salario_diario NUMERIC(12,2);
    recuperacao_ff NUMERIC(5,2);
BEGIN
    -- Avançar a data_atual do game_state
    UPDATE public.game_state
    SET data_atual = data_atual + dias
    WHERE id = 1;

    -- Pagar Salários: Subtrair a folha salarial proporcional aos dias
    -- Assumindo que folha_salarial_atual é o valor SEMANAL
    SELECT folha_salarial_atual INTO folha_atual 
    FROM public.clubes 
    WHERE id = clube_id_input;

    IF FOUND THEN
        salario_diario := folha_atual / 7.0;
        UPDATE public.clubes
        SET orcamento_transferencia = orcamento_transferencia - (salario_diario * dias)
        WHERE id = clube_id_input;
    END IF;

    -- Motor Biológico (Jogadores)
    -- Recupera ~2.14% de Forma Física por dia (15% por semana)
    recuperacao_ff := 2.14 * dias;
    UPDATE public.jogadores
    SET forma_fisica = LEAST(teto_forma_fisica, forma_fisica + recuperacao_ff)
    WHERE clube_id = clube_id_input;

    -- Motor Médico (Departamento Médico)
    -- Diminuir tempo de lesão em DIAS
    UPDATE public.jogadores
    SET dias_lesado = GREATEST(0, dias_lesado - dias)
    WHERE clube_id = clube_id_input AND dias_lesado > 0;

    -- Limpar variável de lesão caso o jogador esteja curado
    UPDATE public.jogadores
    SET tipo_impacto_clinico = NULL
    WHERE clube_id = clube_id_input AND dias_lesado = 0 AND tipo_impacto_clinico IS NOT NULL;

END;
$$;
