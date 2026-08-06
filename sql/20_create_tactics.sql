-- Adiciona as colunas táticas à tabela de clubes
ALTER TABLE public.clubes
ADD COLUMN mentalidade VARCHAR(20) DEFAULT 'equilibrada',
ADD COLUMN estilo_jogo VARCHAR(20) DEFAULT 'padrao',
ADD COLUMN intensidade VARCHAR(20) DEFAULT 'normal';

-- Adiciona restrições de CHECK para garantir os valores corretos
ALTER TABLE public.clubes
ADD CONSTRAINT check_mentalidade CHECK (mentalidade IN ('ofensiva', 'equilibrada', 'defensiva')),
ADD CONSTRAINT check_estilo_jogo CHECK (estilo_jogo IN ('posse', 'contra_ataque', 'padrao')),
ADD CONSTRAINT check_intensidade CHECK (intensidade IN ('alta', 'normal', 'baixa'));

-- Garante que se um clube já existia e estava NULL, receba o default
UPDATE public.clubes
SET 
  mentalidade = 'equilibrada',
  estilo_jogo = 'padrao',
  intensidade = 'normal'
WHERE mentalidade IS NULL OR estilo_jogo IS NULL OR intensidade IS NULL;

-- Notifica o PostgREST para atualizar o schema cache
NOTIFY pgrst, 'reload schema';
