-- =========================================================================
-- PRANCHETA F.C. - SCRIPT PARA DIVERSIFICAR AS IDADES DA BASE
-- =========================================================================

-- Como criamos todos os jogadores da base com 15 anos inicialmente,
-- ninguem sai da base até passarem 5 temporadas!
-- Isso conserta esse problema, distribuindo as idades da base atual
-- aleatoriamente entre 15 e 19 anos, para que todo ano tenhamos 
-- formaturas e novas contratações na "Fornada Anual".

UPDATE public.jogadores
SET idade = floor(random() * 5) + 15
WHERE is_base = TRUE;
