-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE ATUALIZAÇÃO DA ENGINE BIOLÓGICA (FINANÇAS)
-- =========================================================================

-- Atualiza a função para processar TODOS os clubes (para NPCs não ficarem parados no tempo)
-- e debitar os salários do saldo_caixa ao invés do orçamento de transferências.
CREATE OR REPLACE FUNCTION avancar_tempo(clube_id_input INT, dias INT DEFAULT 1)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    recuperacao_ff NUMERIC(5,2);
BEGIN
    -- Avançar a data_atual do game_state
    UPDATE public.game_state
    SET data_atual = data_atual + dias
    WHERE id = 1;

    -- Pagar Salários Diários para TODOS os clubes
    -- (Folha é semanal, dividimos por 7 e multiplicamos pelos dias avançados)
    -- Debitar também custo de manutenção baseado no nível do CT e DM (ex: 500 por nível por dia)
    UPDATE public.clubes
    SET saldo_caixa = saldo_caixa - ((folha_salarial_atual / 7.0) * dias) - (((nivel_ct + nivel_dm) * 500) * dias);

    -- Se o saldo_caixa ficar negativo, marca como em_recuperacao_judicial
    UPDATE public.clubes
    SET em_recuperacao_judicial = TRUE
    WHERE saldo_caixa < 0 AND em_recuperacao_judicial = FALSE;

    -- Motor Biológico (Jogadores de TODOS os clubes)
    -- Recupera ~2.14% de Forma Física por dia (15% por semana)
    recuperacao_ff := 2.14 * dias;
    
    -- Ajuste extra: CTs melhores recuperam stamina mais rápido
    -- A fórmula será: recuperacao base + (nivel_ct * 0.2)
    UPDATE public.jogadores j
    SET forma_fisica = LEAST(teto_forma_fisica, forma_fisica + (recuperacao_ff + ((SELECT nivel_ct FROM public.clubes c WHERE c.id = j.clube_id) * 0.2 * dias)))
    WHERE clube_id IS NOT NULL;

    -- Motor Médico (Departamento Médico)
    -- Diminuir tempo de lesão em DIAS
    UPDATE public.jogadores
    SET dias_lesado = GREATEST(0, dias_lesado - dias)
    WHERE dias_lesado > 0;

    -- Limpar variável de lesão caso o jogador esteja curado
    UPDATE public.jogadores
    SET tipo_impacto_clinico = NULL
    WHERE dias_lesado = 0 AND tipo_impacto_clinico IS NOT NULL;

END;
$$;
