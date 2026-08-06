-- Desativar RLS para permitir atualizações do frontend sem autenticação
ALTER TABLE public.clubes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.jogadores DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.partidas DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.negociacoes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.membros_staff DISABLE ROW LEVEL SECURITY;
