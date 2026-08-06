-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE CORREÇÃO DOS EVENTOS ANUAIS (FORNADA E FÉRIAS)
-- =========================================================================

-- Substituindo a versão do arquivo 22 para corrigir a checagem de virada de ano
CREATE OR REPLACE FUNCTION avancar_tempo(clube_id_input INT, dias INT DEFAULT 1)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    recuperacao_ff NUMERIC(5,2);
    hoje DATE;
    ano_anterior INT;
    ano_novo INT;
BEGIN
    -- 0. Armazenar o ano atual antes de avançar o tempo
    SELECT extract(year from data_atual) INTO ano_anterior FROM public.game_state WHERE id = 1;

    -- 1. Avançar a data_atual do game_state
    UPDATE public.game_state
    SET data_atual = data_atual + dias
    WHERE id = 1;

    SELECT data_atual INTO hoje FROM public.game_state WHERE id = 1;
    ano_novo := extract(year from hoje);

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
    recuperacao_ff := 2.14 * dias;
    
    UPDATE public.jogadores j
    SET forma_fisica = LEAST(teto_forma_fisica, forma_fisica + (
        recuperacao_ff 
        + ((SELECT nivel_ct FROM public.clubes c WHERE c.id = j.clube_id) * 0.2 * dias)
        + (COALESCE((SELECT nivel FROM public.membros_staff WHERE clube_id = j.clube_id AND cargo = 'medico'), 0) * 0.1 * dias)
    ))
    WHERE clube_id IS NOT NULL;

    -- 5. Motor Médico (Departamento Médico)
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
    -- EVENTOS ANUAIS (Youth Intake e Férias)
    -- ==========================================
    -- Se o ano_novo for maior que o ano_anterior, significa que passamos o Reveillon!
    IF ano_novo > ano_anterior THEN
        -- 1. Gera os novos jogadores da Base (Fornada Anual)
        PERFORM fornada_anual(ano_novo);
        
        -- 2. Recupera 100% da forma física de todos os jogadores
        PERFORM recuperar_ferias();
    END IF;

END;
$$;
