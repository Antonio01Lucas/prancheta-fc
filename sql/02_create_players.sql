-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE CRIAÇÃO DA TABELA DE JOGADORES / ATLETAS (V3)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.jogadores (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    idade INT NOT NULL CHECK (idade BETWEEN 15 AND 45),
    posicao VARCHAR(3) NOT NULL CHECK (posicao IN ('GR', 'DC', 'LE', 'LD', 'MC', 'MD', 'ME', 'AM', 'PL', 'PT')),
    
    -- Vínculo Contratual (HUB 5.2)
    clube_id BIGINT REFERENCES public.clubes(id) ON DELETE SET NULL, -- NULL significa "Agente Livre" (Desempregado)
    salario_semanal NUMERIC(12, 2) NOT NULL DEFAULT 1000.00,
    meses_contrato_restantes INT NOT NULL DEFAULT 12,
    
    -- 📊 Macro-Atributos Combinados Visíveis (1-99) (HUB 3.2)[cite: 1]
    criacao SMALLINT NOT NULL DEFAULT 50 CHECK (criacao BETWEEN 1 AND 99),
    finalizacao SMALLINT NOT NULL DEFAULT 50 CHECK (finalizacao BETWEEN 1 AND 99),
    desarme SMALLINT NOT NULL DEFAULT 50 CHECK (desarme BETWEEN 1 AND 99),
    drible SMALLINT NOT NULL DEFAULT 50 CHECK (drible BETWEEN 1 AND 99),
    jogo_aereo SMALLINT NOT NULL DEFAULT 50 CHECK (jogo_aereo BETWEEN 1 AND 99),
    stamina SMALLINT NOT NULL DEFAULT 50 CHECK (stamina BETWEEN 1 AND 99),
    
    -- 🧤 Atributos Exclusivos de Guarda-Redes (GR) (1-99)[cite: 1]
    paredon SMALLINT DEFAULT NULL CHECK (paredon IS NULL OR (paredon BETWEEN 1 AND 99)),
    saida SMALLINT DEFAULT NULL CHECK (saida IS NULL OR (saida BETWEEN 1 AND 99)),
    
    -- 🧬 Atributos Ocultos de Segundo Plano (Engine)[cite: 1]
    potencial_oculto SMALLINT NOT NULL DEFAULT 60 CHECK (potencial_oculto BETWEEN 1 AND 99),
    consistencia SMALLINT NOT NULL DEFAULT 50 CHECK (consistencia BETWEEN 1 AND 99),
    propensao_lesao SMALLINT NOT NULL DEFAULT 30 CHECK (propensao_lesao BETWEEN 1 AND 99),
    jogos_grandes SMALLINT NOT NULL DEFAULT 50 CHECK (jogos_grandes BETWEEN 1 AND 99),
    
    -- 🔋 Variáveis de Estado Biológico Dinâmico (Match Engine / DM)[cite: 1]
    forma_fisica NUMERIC(5, 2) NOT NULL DEFAULT 100.00 CHECK (forma_fisica BETWEEN 0.00 AND 100.00), -- FF %[cite: 1]
    teto_forma_fisica SMALLINT NOT NULL DEFAULT 100 CHECK (teto_forma_fisica BETWEEN 50 AND 100),    -- Modificado por Lesão de Sacrifício[cite: 1]
    semanas_lesado INT NOT NULL DEFAULT 0,                                                            -- Tempo de estaleiro restante[cite: 1]
    tipo_impacto_clinico VARCHAR(20) DEFAULT NULL CHECK (tipo_impacto_clinico IN ('afastamento', 'sacrificio', NULL)), --[cite: 1]
    
    -- Metadados
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Habilitar Segurança de Linha (RLS)
ALTER TABLE public.jogadores ENABLE ROW LEVEL SECURITY;

-- Políticas de Acesso
CREATE POLICY "Permitir leitura pública de jogadores" ON public.jogadores FOR SELECT USING (true);
CREATE POLICY "Permitir modificação total por usuários autenticados" ON public.jogadores FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Índices de Performance (O motor vai buscar o elenco de um clube específico a cada segundo)
CREATE INDEX IF NOT EXISTS idx_jogadores_clube ON public.jogadores(clube_id);
CREATE INDEX IF NOT EXISTS idx_jogadores_posicao ON public.jogadores(posicao);