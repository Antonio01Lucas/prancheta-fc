-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE CORREÇÃO DE SEGURANÇA (RLS) PARA MODO SINGLE-PLAYER
-- =========================================================================

-- Como o jogo não possui sistema de login (usuários "anon" = anônimos), 
-- o Supabase bloqueava silenciosamente as atualizações que o jogo tentava fazer 
-- nas tabelas de clubes, jogadores, staff, etc.

-- Este script garante que o jogo local consiga atualizar os dados corretamente.

CREATE POLICY "Permitir modificacao total para anon" ON public.clubes FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao total para anon" ON public.jogadores FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao total para anon" ON public.game_state FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao total para anon" ON public.partidas FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao total para anon" ON public.campeonatos FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao total para anon" ON public.classificacao FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao total para anon" ON public.calendario FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao total para anon" ON public.negociacoes FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir modificacao total para anon" ON public.membros_staff FOR ALL TO anon USING (true) WITH CHECK (true);
