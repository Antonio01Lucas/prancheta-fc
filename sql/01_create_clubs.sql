-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE CRIAÇÃO DA TABELA DE CLUBES (V3)
-- =========================================================================

-- 1. Criação da Tabela Estrutural de Clubes
CREATE TABLE IF NOT EXISTS public.clubes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    divisao CHAR(1) NOT NULL CHECK (divisao IN ('A', 'B', 'C', 'D')),
    
    -- Finanças (HUB 5.0)
    orcamento_transferencia NUMERIC(15, 2) NOT NULL DEFAULT 500000.00,
    folha_salarial_atual NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    folha_salarial_maxima NUMERIC(15, 2) NOT NULL DEFAULT 2000000.00, -- Teto do FPF (70%)
    em_recuperacao_judicial BOOLEAN NOT NULL DEFAULT FALSE,            -- Crise política (HUB 3.1)
    
    -- Infraestrutura & Staff (HUB 3.1 / HUB 3.5)
    nivel_ct INT NOT NULL DEFAULT 1 CHECK (nivel_ct BETWEEN 1 AND 5),  -- Afeta fadiga muscular
    nivel_dm INT NOT NULL DEFAULT 1 CHECK (nivel_dm BETWEEN 1 AND 5),  -- Afeta tempo de estaleiro
    
    -- Identidade Visual & IA (HUB 4.0)
    cor_primaria VARCHAR(7) NOT NULL DEFAULT '#FFFFFF',                -- Hexadecimal Neon/Padrão
    cor_secundaria VARCHAR(7) NOT NULL DEFAULT '#000000',              -- Hexadecimal Neon/Padrão
    reputacao INT NOT NULL DEFAULT 30 CHECK (reputacao BETWEEN 1 AND 100), -- Peso de escolha da IA
    
    -- Metadados
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Configuração de Segurança de Linha (Row Level Security - RLS)
-- Como estamos na fase Beta com Supabase, habilitamos para proteger a integridade
ALTER TABLE public.clubes ENABLE ROW LEVEL SECURITY;

-- 3. Políticas de Acesso (Policies) para o Ambiente de Testes
-- Permitir que qualquer testador ou visitante leia os dados dos clubes (essencial para tabelas e clasificações)
CREATE POLICY "Permitir leitura pública de clubes" 
ON public.clubes FOR SELECT 
USING (true);

-- Permitir modificações completas apenas para requisições autenticadas (o teu código via service)
CREATE POLICY "Permitir modificação total por usuários autenticados" 
ON public.clubes FOR ALL 
TO authenticated 
USING (true)
WITH CHECK (true);

-- 4. Índices Táticos de Performance
-- O motor vai ler a tabela de classificação e divisões o tempo todo, este índice evita lentidão
CREATE INDEX IF NOT EXISTS idx_clubes_divisao ON public.clubes(divisao);