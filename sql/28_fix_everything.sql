-- =========================================================================
-- PRANCHETA F.C. - SCRIPT PARA RECALCULAR A CLASSIFICAÇÃO E CORRIGIR BUGS
-- =========================================================================

-- 1. Recalcula a tabela de classificação baseada apenas nos jogos marcados como jogados
CREATE OR REPLACE FUNCTION recalcular_classificacao()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    camp RECORD;
    c RECORD;
    j RECORD;
    pts_mandante INT;
    pts_visitante INT;
BEGIN
    FOR camp IN SELECT id FROM public.campeonatos LOOP
        -- Zera a tabela deste campeonato
        UPDATE public.classificacao
        SET jogos = 0, pontos = 0, vitorias = 0, empates = 0, derrotas = 0, gols_pro = 0, gols_contra = 0, saldo_gols = 0
        WHERE campeonato_id = camp.id;

        -- Soma tudo de novo
        FOR j IN SELECT * FROM public.calendario WHERE campeonato_id = camp.id AND jogada = true LOOP
            pts_mandante := 0;
            pts_visitante := 0;

            IF j.gols_mandante > j.gols_visitante THEN
                pts_mandante := 3;
            ELSIF j.gols_mandante < j.gols_visitante THEN
                pts_visitante := 3;
            ELSE
                pts_mandante := 1;
                pts_visitante := 1;
            END IF;

            -- Mandante
            UPDATE public.classificacao
            SET 
                jogos = jogos + 1,
                pontos = pontos + pts_mandante,
                vitorias = vitorias + CASE WHEN pts_mandante = 3 THEN 1 ELSE 0 END,
                empates = empates + CASE WHEN pts_mandante = 1 THEN 1 ELSE 0 END,
                derrotas = derrotas + CASE WHEN pts_mandante = 0 THEN 1 ELSE 0 END,
                gols_pro = gols_pro + j.gols_mandante,
                gols_contra = gols_contra + j.gols_visitante,
                saldo_gols = saldo_gols + (j.gols_mandante - j.gols_visitante)
            WHERE campeonato_id = camp.id AND clube_id = j.clube_mandante_id;

            -- Visitante
            UPDATE public.classificacao
            SET 
                jogos = jogos + 1,
                pontos = pontos + pts_visitante,
                vitorias = vitorias + CASE WHEN pts_visitante = 3 THEN 1 ELSE 0 END,
                empates = empates + CASE WHEN pts_visitante = 1 THEN 1 ELSE 0 END,
                derrotas = derrotas + CASE WHEN pts_visitante = 0 THEN 1 ELSE 0 END,
                gols_pro = gols_pro + j.gols_visitante,
                gols_contra = gols_contra + j.gols_mandante,
                saldo_gols = saldo_gols + (j.gols_visitante - j.gols_mandante)
            WHERE campeonato_id = camp.id AND clube_id = j.clube_visitante_id;
        END LOOP;
    END LOOP;
END;
$$;

-- Roda o recalculo agora mesmo
SELECT recalcular_classificacao();

-- 2. Consertando os scripts anuais de vez e unificando as correções!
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
    SELECT extract(year from data_atual) INTO ano_anterior FROM public.game_state WHERE id = 1;

    UPDATE public.game_state
    SET data_atual = data_atual + dias
    WHERE id = 1;

    SELECT data_atual INTO hoje FROM public.game_state WHERE id = 1;
    ano_novo := extract(year from hoje);

    UPDATE public.clubes c
    SET saldo_caixa = saldo_caixa 
                      - ((folha_salarial_atual / 7.0) * dias) 
                      - (((nivel_ct + nivel_dm + nivel_base) * 500) * dias)
                      - (COALESCE((SELECT SUM(salario_semanal) FROM public.membros_staff WHERE clube_id = c.id), 0) / 7.0 * dias)
    WHERE c.id IS NOT NULL;

    UPDATE public.clubes
    SET em_recuperacao_judicial = TRUE
    WHERE saldo_caixa < 0 AND em_recuperacao_judicial = FALSE;

    recuperacao_ff := 2.14 * dias;
    
    UPDATE public.jogadores j
    SET forma_fisica = LEAST(teto_forma_fisica, forma_fisica + (
        recuperacao_ff 
        + ((SELECT nivel_ct FROM public.clubes c WHERE c.id = j.clube_id) * 0.2 * dias)
        + (COALESCE((SELECT nivel FROM public.membros_staff WHERE clube_id = j.clube_id AND cargo = 'medico'), 0) * 0.1 * dias)
    ))
    WHERE clube_id IS NOT NULL;

    UPDATE public.jogadores j
    SET dias_lesado = GREATEST(0, dias_lesado - (
        dias + (COALESCE((SELECT nivel FROM public.membros_staff WHERE clube_id = j.clube_id AND cargo = 'medico'), 0) * 0.05 * dias)
    ))
    WHERE dias_lesado > 0;

    UPDATE public.jogadores
    SET tipo_impacto_clinico = NULL
    WHERE dias_lesado <= 0 AND tipo_impacto_clinico IS NOT NULL;

    IF extract(isodow from hoje) = 7 THEN 
        PERFORM evoluir_base();
        PERFORM processar_negociacoes(hoje);
    END IF;

    -- ==========================================
    -- EVENTOS ANUAIS FIXOS!
    -- ==========================================
    IF ano_novo > ano_anterior THEN
        PERFORM fornada_anual(ano_novo);
        
        -- Atualizamos o script de ferias para nao bugar o safeupdate!
        UPDATE public.jogadores
        SET forma_fisica = teto_forma_fisica,
            dias_lesado = 0,
            tipo_impacto_clinico = NULL
        WHERE id IS NOT NULL;
    END IF;

END;
$$;
