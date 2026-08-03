-- =========================================================================
-- PRANCHETA F.C. - ADICIONAR X,Y AOS JOGADORES
-- =========================================================================

-- Adiciona as colunas para salvar as posições (0 a 100) no campo tático
ALTER TABLE public.jogadores ADD COLUMN posicao_x NUMERIC(5,2);
ALTER TABLE public.jogadores ADD COLUMN posicao_y NUMERIC(5,2);
