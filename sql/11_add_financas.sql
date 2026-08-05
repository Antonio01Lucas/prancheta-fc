-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE ADIÇÃO DE FINANÇAS E INFRAESTRUTURA
-- =========================================================================

-- 1. Adicionando Colunas na Tabela de Clubes
ALTER TABLE public.clubes
ADD COLUMN IF NOT EXISTS saldo_caixa NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS capacidade_estadio INT NOT NULL DEFAULT 20000,
ADD COLUMN IF NOT EXISTS precos_ingressos JSONB NOT NULL DEFAULT '{"geral": 30, "arquibancada": 60, "cadeira": 120, "camarote": 300}'::jsonb,
ADD COLUMN IF NOT EXISTS socios_torcedores INT NOT NULL DEFAULT 5000;

-- 2. Atualizar o saldo_caixa inicial baseado na reputação dos clubes existentes
-- Ex: Reputação 50 * 500.000 = 25.000.000
UPDATE public.clubes
SET saldo_caixa = reputacao * 500000;

-- 3. Atualizar capacidade de estádio baseada na reputação
UPDATE public.clubes
SET capacidade_estadio = reputacao * 500; -- Reputação 50 = 25.000 de capacidade

-- 4. Atualizar sócios torcedores baseados na reputação
UPDATE public.clubes
SET socios_torcedores = reputacao * 100; -- Reputação 50 = 5.000 sócios

-- 5. Função RPC para adicionar saldo (usado pela bilheteria)
CREATE OR REPLACE FUNCTION adicionar_saldo(clube_id INT, valor NUMERIC)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.clubes
    SET saldo_caixa = saldo_caixa + valor
    WHERE id = clube_id;
END;
$$;
