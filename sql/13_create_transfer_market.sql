-- =========================================================================
-- PRANCHETA F.C. - HUB 6.0: MERCADO DE TRANSFERÊNCIAS (COMPLEXO)
-- =========================================================================

-- 1. Novas colunas na tabela de jogadores para gerenciar Mercado e IA Humana
ALTER TABLE public.jogadores
ADD COLUMN IF NOT EXISTS valor_mercado NUMERIC(12, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS satisfacao SMALLINT DEFAULT 100 CHECK (satisfacao BETWEEN 0 AND 100),
ADD COLUMN IF NOT EXISTS is_listado BOOLEAN DEFAULT FALSE;

-- Preencher valor de mercado inicial baseado no Overall e Idade
-- OVR = média dos 5 atributos principais (ignora GR pra simplificar no update em massa)
UPDATE public.jogadores
SET valor_mercado = (
    POWER(((criacao + finalizacao + desarme + drible + jogo_aereo) / 5.0), 2) * 2000 
    * CASE 
        WHEN idade < 22 THEN 1.5
        WHEN idade > 30 THEN 0.6
        ELSE 1.0 
      END
);

-- 2. Tabela Assíncrona de Negociações
CREATE TABLE IF NOT EXISTS public.negociacoes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    jogador_id BIGINT REFERENCES public.jogadores(id) ON DELETE CASCADE,
    clube_comprador_id BIGINT REFERENCES public.clubes(id) ON DELETE CASCADE,
    clube_vendedor_id BIGINT REFERENCES public.clubes(id) ON DELETE CASCADE, -- Pode ser NULL se Agente Livre
    
    valor_transferencia NUMERIC(12, 2) NOT NULL, -- O que o comprador paga ao vendedor
    salario_oferecido NUMERIC(12, 2) NOT NULL, -- O que o comprador paga ao jogador
    
    status VARCHAR(50) DEFAULT 'aguardando_clube' 
        CHECK (status IN (
            'aguardando_clube',     -- NPC Vendedor avaliando
            'aguardando_jogador',   -- NPC Jogador avaliando
            'recusada',             -- Falhou (fica no log)
            'aceita',               -- Ambos aceitaram, aguardando conclusão (avançar data)
            'concluida'             -- Jogador foi transferido com sucesso
        )),
    
    data_resposta DATE NOT NULL, -- Quando o NPC vai responder (ex: data_atual + 2 dias)
    mensagem_log TEXT,           -- Justificativa ("O jogador recusou o salário", etc)
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.negociacoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Permitir leitura total das negociacoes" ON public.negociacoes FOR SELECT USING (true);
CREATE POLICY "Permitir alteracao nas negociacoes anon" ON public.negociacoes FOR ALL USING (true) WITH CHECK (true);
