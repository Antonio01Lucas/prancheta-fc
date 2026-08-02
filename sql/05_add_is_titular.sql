-- =========================================================================
-- PRANCHETA F.C. - ADICIONANDO STATUS DE TITULAR AOS JOGADORES
-- =========================================================================

-- 1. Adiciona a coluna is_titular
ALTER TABLE public.jogadores 
ADD COLUMN IF NOT EXISTS is_titular BOOLEAN NOT NULL DEFAULT false;

-- 2. Atualiza os 11 primeiros jogadores de cada clube para serem titulares
WITH TitularesIniciais AS (
    SELECT id
    FROM (
        SELECT id, ROW_NUMBER() OVER(PARTITION BY clube_id ORDER BY id) as rn
        FROM public.jogadores
    ) sub
    WHERE rn <= 11
)
UPDATE public.jogadores
SET is_titular = true
WHERE id IN (SELECT id FROM TitularesIniciais);
