-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE RESET DE TEMPORADA
-- =========================================================================

-- Função para recuperar a stamina de todos os jogadores para 100% durante as férias
CREATE OR REPLACE FUNCTION recuperar_ferias()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.jogadores
    SET forma_fisica = teto_forma_fisica,
        dias_lesado = 0,
        tipo_impacto_clinico = NULL
    WHERE id IS NOT NULL;
END;
$$;

-- Notifica o PostgREST
NOTIFY pgrst, 'reload schema';
