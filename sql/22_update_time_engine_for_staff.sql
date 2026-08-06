-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE ATUALIZAÇÃO DA ENGINE BIOLÓGICA (COM STAFF)
-- =========================================================================

-- Substituindo a versão do arquivo 19_update_time_engine_for_youth para incluir a lógica de comissão técnica
CREATE OR REPLACE FUNCTION avancar_tempo(clube_id_input INT, dias INT DEFAULT 1)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    recuperacao_ff NUMERIC(5,2);
    hoje DATE;
BEGIN
    -- 1. Avançar a data_atual do game_state
    UPDATE public.game_state
    SET data_atual = data_atual + dias
    WHERE id = 1;

    SELECT data_atual INTO hoje FROM public.game_state WHERE id = 1;

    -- 2. Pagar Salários Diários para TODOS os clubes (Jogadores + Staff) e Custo CT
    UPDATE public.clubes c
    SET saldo_caixa = saldo_caixa 
                      - ((folha_salarial_atual / 7.0) * dias) 
                      - (((nivel_ct + nivel_dm + nivel_base) * 500) * dias)
                      - (COALESCE((SELECT SUM(salario_semanal) FROM public.membros_staff WHERE clube_id = c.id), 0) / 7.0 * dias)
    WHERE c.id IS NOT NULL;

    -- 3. Marcar Recuperação Judicial
    UPDATE public.clubes
    SET em_recuperacao_judicial = TRUE
    WHERE saldo_caixa < 0 AND em_recuperacao_judicial = FALSE;

    -- 4. Motor Biológico (Jogadores de TODOS os clubes)
    -- Recupera ~2.14% de Forma Física por dia (15% por semana)
    recuperacao_ff := 2.14 * dias;
    
    -- Ajuste extra: CTs melhores e MÉDICOS melhores recuperam stamina mais rápido
    -- A fórmula será: recuperacao base + (nivel_ct * 0.2) + (nivel do medico * 0.1)
    UPDATE public.jogadores j
    SET forma_fisica = LEAST(teto_forma_fisica, forma_fisica + (
        recuperacao_ff 
        + ((SELECT nivel_ct FROM public.clubes c WHERE c.id = j.clube_id) * 0.2 * dias)
        + (COALESCE((SELECT nivel FROM public.membros_staff WHERE clube_id = j.clube_id AND cargo = 'medico'), 0) * 0.1 * dias)
    ))
    WHERE clube_id IS NOT NULL;

    -- 5. Motor Médico (Departamento Médico)
    -- Diminuir tempo de lesão em DIAS
    UPDATE public.jogadores j
    SET dias_lesado = GREATEST(0, dias_lesado - (
        dias + (COALESCE((SELECT nivel FROM public.membros_staff WHERE clube_id = j.clube_id AND cargo = 'medico'), 0) * 0.05 * dias)
    ))
    WHERE dias_lesado > 0;

    -- 6. Limpar variável de lesão caso o jogador esteja curado
    UPDATE public.jogadores
    SET tipo_impacto_clinico = NULL
    WHERE dias_lesado <= 0 AND tipo_impacto_clinico IS NOT NULL;

    -- ==========================================
    -- EVENTOS SEMANAIS (Lógica da Categoria de Base)
    -- ==========================================
    IF extract(isodow from hoje) = 7 THEN -- Se for Domingo
        PERFORM evoluir_base();
        PERFORM processar_negociacoes(hoje);
    END IF;

    -- ==========================================
    -- EVENTOS ANUAIS (Youth Intake)
    -- ==========================================
    IF extract(month from hoje) = 1 AND extract(day from hoje) = 1 THEN
        PERFORM fornada_anual(hoje);
    END IF;

END;
$$;
