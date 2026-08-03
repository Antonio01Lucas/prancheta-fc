-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DA TABELA DE PARTIDAS
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.partidas (
    id SERIAL PRIMARY KEY,
    clube_id INT NOT NULL REFERENCES public.clubes(id) ON DELETE CASCADE,
    adversario_nome VARCHAR(100) NOT NULL,
    gols_pro INT NOT NULL DEFAULT 0,
    gols_contra INT NOT NULL DEFAULT 0,
    data_partida DATE NOT NULL, -- Data no jogo em que a partida ocorreu
    eventos_json JSONB NOT NULL DEFAULT '[]'::jsonb, -- Log de eventos minuto a minuto
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Permissões do Supabase (RLS - Row Level Security)
ALTER TABLE public.partidas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir leitura de todas as partidas" ON public.partidas
    FOR SELECT USING (true);

CREATE POLICY "Permitir inserção de partidas" ON public.partidas
    FOR INSERT WITH CHECK (true);
