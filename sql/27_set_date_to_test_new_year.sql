-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE TESTE: PULAR PARA O FIM DO ANO
-- =========================================================================

-- Isso vai forçar a data do jogo a ir para o final de Dezembro, 
-- para testarmos a virada do ano no próximo "Avançar Semana".

UPDATE public.game_state
SET data_atual = '2026-12-28'
WHERE id = 1;
