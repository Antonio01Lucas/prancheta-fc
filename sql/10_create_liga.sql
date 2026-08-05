-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE CRIAÇÃO DA LIGA / CAMPEONATO (V3)
-- =========================================================================

-- 1. Tabela de Campeonatos
CREATE TABLE IF NOT EXISTS public.campeonatos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    temporada INT NOT NULL,
    rodada_atual INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabela de Classificação
CREATE TABLE IF NOT EXISTS public.classificacao (
    id SERIAL PRIMARY KEY,
    campeonato_id INT NOT NULL REFERENCES public.campeonatos(id) ON DELETE CASCADE,
    clube_id BIGINT NOT NULL REFERENCES public.clubes(id) ON DELETE CASCADE,
    pontos INT NOT NULL DEFAULT 0,
    jogos INT NOT NULL DEFAULT 0,
    vitorias INT NOT NULL DEFAULT 0,
    empates INT NOT NULL DEFAULT 0,
    derrotas INT NOT NULL DEFAULT 0,
    gols_pro INT NOT NULL DEFAULT 0,
    gols_contra INT NOT NULL DEFAULT 0,
    saldo_gols INT NOT NULL DEFAULT 0,
    UNIQUE(campeonato_id, clube_id)
);

-- 3. Tabela do Calendário (Agendamento Fiel de Partidas)
CREATE TABLE IF NOT EXISTS public.calendario (
    id SERIAL PRIMARY KEY,
    campeonato_id INT NOT NULL REFERENCES public.campeonatos(id) ON DELETE CASCADE,
    rodada INT NOT NULL,
    clube_mandante_id BIGINT NOT NULL REFERENCES public.clubes(id),
    clube_visitante_id BIGINT NOT NULL REFERENCES public.clubes(id),
    data_partida TIMESTAMP WITH TIME ZONE NOT NULL, -- Inclui a hora exata do jogo
    jogada BOOLEAN NOT NULL DEFAULT false,
    gols_mandante INT,
    gols_visitante INT,
    partida_id INT REFERENCES public.partidas(id), -- Nullable, preenchido se o log for salvo
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS (Row Level Security) - Aberto para o beta
ALTER TABLE public.campeonatos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classificacao ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendario ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir leitura total campeonatos" ON public.campeonatos FOR SELECT USING (true);
CREATE POLICY "Permitir leitura total classificacao" ON public.classificacao FOR SELECT USING (true);
CREATE POLICY "Permitir leitura total calendario" ON public.calendario FOR SELECT USING (true);

CREATE POLICY "Permitir modificacao campeonatos" ON public.campeonatos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao classificacao" ON public.classificacao FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao calendario" ON public.calendario FOR ALL USING (true) WITH CHECK (true);
