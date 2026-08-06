-- =========================================================================
-- PRANCHETA F.C. - HUB 7.0: ATUALIZAÇÃO DA ENGINE BIOLÓGICA PARA BASE
-- =========================================================================

-- Atualiza a função avancar_tempo para incluir o motor da base
CREATE OR REPLACE FUNCTION avancar_tempo(clube_id_input INT, dias INT DEFAULT 1)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    recuperacao_ff NUMERIC(5,2);
    nova_data DATE;
    dia_semana INT;
BEGIN
    -- Avançar a data_atual do game_state
    UPDATE public.game_state
    SET data_atual = data_atual + dias
    WHERE id = 1
    RETURNING data_atual INTO nova_data;

    -- Pagar Salários Diários para TODOS os clubes
    UPDATE public.clubes
    SET saldo_caixa = saldo_caixa - ((folha_salarial_atual / 7.0) * dias) - (((nivel_ct + nivel_dm) * 500) * dias)
    WHERE id > 0;

    -- Se o saldo_caixa ficar negativo, marca como em_recuperacao_judicial
    UPDATE public.clubes
    SET em_recuperacao_judicial = TRUE
    WHERE saldo_caixa < 0 AND em_recuperacao_judicial = FALSE;

    -- Motor Biológico (Jogadores de TODOS os clubes)
    recuperacao_ff := 2.14 * dias;
    
    UPDATE public.jogadores j
    SET forma_fisica = LEAST(teto_forma_fisica, forma_fisica + (recuperacao_ff + (COALESCE((SELECT nivel_ct FROM public.clubes c WHERE c.id = j.clube_id), 0) * 0.2 * dias)))
    WHERE clube_id IS NOT NULL;

    -- Motor Médico (Departamento Médico)
    UPDATE public.jogadores
    SET dias_lesado = GREATEST(0, dias_lesado - dias)
    WHERE dias_lesado > 0;

    UPDATE public.jogadores
    SET tipo_impacto_clinico = NULL
    WHERE dias_lesado = 0 AND tipo_impacto_clinico IS NOT NULL;

    -- HUB 6.0: Roda a IA do Mercado de Transferências
    PERFORM processar_negociacoes(nova_data);

    -- HUB 7.0: Motor da Categoria de Base (Sub-20)
    -- Evolui a base toda semana (Domingo)
    dia_semana := EXTRACT(DOW FROM nova_data);
    IF dia_semana = 0 THEN
        PERFORM evoluir_base();
    END IF;

    -- Fornada anual (1º de Janeiro)
    IF EXTRACT(DAY FROM nova_data) = 1 AND EXTRACT(MONTH FROM nova_data) = 1 THEN
        PERFORM fornada_anual(CAST(EXTRACT(YEAR FROM nova_data) AS INT));
    END IF;

END;
$$;
