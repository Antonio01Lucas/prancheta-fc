-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE INSERÇÃO DE 17 JOGADORES ADICIONAIS
-- =========================================================================

-- Inserindo 17 novos jogadores vinculados ao 'Prancheta F.C.'
-- Como já tínhamos 5 jogadores que foram marcados como titulares, vamos inserir mais 6 como titulares e 11 como reservas.

INSERT INTO public.jogadores (
    nome, idade, posicao, clube_id, salario_semanal, meses_contrato_restantes,
    criacao, finalizacao, desarme, drible, jogo_aereo, stamina,
    paredon, saida, potencial_oculto, consistencia, propensao_lesao, 
    jogos_grandes, forma_fisica, teto_forma_fisica, semanas_lesado, tipo_impacto_clinico,
    is_titular
) VALUES 
-- ==========================================
-- 6 NOVOS TITULARES (Completando os 11)
-- ==========================================
(
    'Léo Rápido', 24, 'LE', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    15000.00, 36, 60, 40, 75, 80, 50, 92, NULL, NULL, 78, 65, 30, 60, 100.00, 100, 0, NULL, true
),
(
    'Marcos "Locomotiva"', 27, 'LD', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    18000.00, 24, 65, 45, 78, 75, 55, 95, NULL, NULL, 80, 75, 20, 70, 98.00, 100, 0, NULL, true
),
(
    'Xerife Souza', 30, 'DC', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    32000.00, 12, 40, 20, 92, 30, 95, 75, NULL, NULL, 75, 85, 40, 90, 95.00, 100, 0, NULL, true
),
(
    'Geraldo Motor', 29, 'MC', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    28000.00, 24, 75, 50, 85, 65, 60, 98, NULL, NULL, 82, 90, 10, 80, 92.00, 100, 0, NULL, true
),
(
    'Davi Flecha', 22, 'MD', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    22000.00, 48, 80, 70, 45, 88, 55, 85, NULL, NULL, 88, 70, 25, 75, 96.00, 100, 0, NULL, true
),
(
    'Lucas "Mágico"', 25, 'AM', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    40000.00, 36, 92, 80, 30, 90, 40, 70, NULL, NULL, 90, 80, 45, 85, 85.00, 100, 0, NULL, true
),

-- ==========================================
-- 11 RESERVAS
-- ==========================================
(
    'Beto Frangueiro', 21, 'GR', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    8000.00, 12, 20, 10, 60, 15, 75, 50, 65, 55, 85, 50, 20, 40, 100.00, 100, 0, NULL, false
),
(
    'Zagueiro Jovem', 19, 'DC', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    5000.00, 48, 30, 20, 70, 35, 75, 60, NULL, NULL, 92, 40, 15, 30, 100.00, 100, 0, NULL, false
),
(
    'Veterano Silva', 36, 'DC', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    12000.00, 6, 50, 30, 82, 40, 88, 45, NULL, NULL, 70, 85, 80, 95, 80.00, 85, 0, NULL, false
),
(
    'Lateral Lento', 26, 'LE', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    10000.00, 24, 60, 30, 65, 60, 50, 70, NULL, NULL, 72, 60, 30, 50, 100.00, 100, 0, NULL, false
),
(
    'Coringa Direita', 23, 'LD', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    11000.00, 36, 65, 40, 68, 70, 55, 85, NULL, NULL, 78, 65, 20, 60, 95.00, 100, 0, NULL, false
),
(
    'Volante Brucutu', 31, 'MC', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    18000.00, 12, 40, 25, 88, 45, 80, 85, NULL, NULL, 75, 80, 40, 75, 90.00, 100, 0, NULL, false
),
(
    'Meia Promessa', 18, 'MC', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    4000.00, 48, 75, 55, 50, 78, 45, 65, NULL, NULL, 95, 45, 10, 50, 100.00, 100, 0, NULL, false
),
(
    'Extremo Cansado', 28, 'MD', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    14000.00, 12, 70, 60, 35, 75, 50, 40, NULL, NULL, 76, 55, 60, 65, 65.00, 90, 0, NULL, false
),
(
    'Ponta Veloz', 20, 'ME', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    12000.00, 36, 75, 65, 30, 85, 45, 82, NULL, NULL, 88, 50, 20, 55, 98.00, 100, 0, NULL, false
),
(
    'Reserva Criativo', 25, 'AM', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    15000.00, 24, 82, 68, 40, 80, 50, 65, NULL, NULL, 80, 60, 30, 60, 100.00, 100, 0, NULL, false
),
(
    'Atacante Poste', 33, 'PL', (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    20000.00, 12, 45, 85, 25, 50, 95, 55, NULL, NULL, 75, 75, 50, 80, 85.00, 95, 0, NULL, false
);
