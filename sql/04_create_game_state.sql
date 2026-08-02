-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE CRIAÇÃO DO ESTADO GLOBAL DO JOGO (TIME ENGINE)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.game_state (
    id INT PRIMARY KEY DEFAULT 1, -- Sempre 1, pois é um estado global por enquanto
    data_atual DATE NOT NULL DEFAULT '2024-07-01',
    temporada INT NOT NULL DEFAULT 2024,
    
    -- Metadados
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed inicial (Garante que só haja uma linha com ID 1)
INSERT INTO public.game_state (id, data_atual, temporada) 
VALUES (1, '2024-07-01', 2024)
ON CONFLICT (id) DO NOTHING;

-- Habilitar Segurança de Linha (RLS)
ALTER TABLE public.game_state ENABLE ROW LEVEL SECURITY;

-- Políticas de Acesso
CREATE POLICY "Permitir leitura pública do estado" ON public.game_state FOR SELECT USING (true);
CREATE POLICY "Permitir atualização do estado" ON public.game_state FOR UPDATE USING (true) WITH CHECK (true);
