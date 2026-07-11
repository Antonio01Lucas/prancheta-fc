-- =========================================================================
-- PRANCHETA F.C. - SCRIPT DE INSERÇÃO DE DADOS DE TESTE (SEED)
-- =========================================================================

-- 1. Limpeza prévia para evitar duplicados se rodares o script duas vezes
DELETE FROM public.jogadores;
DELETE FROM public.clubes;

-- 2. Inserção do nosso Clube Principal (ID será gerado automaticamente)
INSERT INTO public.clubes (
    nome, divisao, orcamento_transferencia, folha_salarial_atual, 
    folha_salarial_maxima, em_recuperacao_judicial, nivel_ct, nivel_dm, 
    cor_primaria, cor_secundaria, reputacao
) VALUES (
    'Prancheta F.C.', 'A', 12500000.00, 485000.00, 2000000.00, FALSE, 3, 2, '#10b981', '#09090b', 75
);

-- 3. Inserção do Plantel Inicial vinculado ao clube criado acima
-- Usamos um subquery (SELECT id...) para garantir que os jogadores fiquem amarrados ao clube correto
INSERT INTO public.jogadores (
    nome, idade, posicao, clube_id, salario_semanal, meses_contrato_restantes,
    criacao, finalizacao, desarme, drible, jogo_aereo, stamina,
    paredon, saida, potencial_oculto, consistencia, propensao_lesao, 
    jogos_grandes, forma_fisica, teto_forma_fisica, semanas_lesado, tipo_impacto_clinico
) VALUES 
-- Guarda-Redes (Titular Absoluto)
(
    'Victor "Muralha" Silva', 29, 'GR', 
    (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    25000.00, 24,
    30, 15, 80, 20, 85, 70, -- Atributos de linha base
    88, 82, -- Atributos exclusivos de GR (Paredon, Saída)
    85, 75, 20, 80, 100.00, 100, 0, NULL
),

-- Defesa Central (O Capitão do time)
(
    'Capitão Thiago', 32, 'DC', 
    (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    35000.00, 12,
    65, 40, 89, 45, 92, 78,
    NULL, NULL, 80, 85, 25, 90, 95.50, 100, 0, NULL
),

-- Médio Criativo (O Maestro - Estado: Cansado para testar o Alerta Vermelho < 80%)
(
    'Vitinho Maestro', 26, 'MC', 
    (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    45000.00, 36,
    91, 72, 55, 88, 60, 65,
    NULL, NULL, 93, 70, 40, 85, 74.00, 100, 0, NULL -- Forma física em 74%
),

-- Avançado Extremo (Jovem Promessa da Base)
(
    'Garoto Prodígio', 18, 'PT', 
    (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    5000.00, 48,
    75, 70, 30, 85, 55, 80,
    NULL, NULL, 95, 60, 15, 70, 100.00, 100, 0, NULL
),

-- Ponta-de-Lança (O Artilheiro - Estado: No Departamento Médico)
(
    'Matador Careca', 28, 'PL', 
    (SELECT id FROM public.clubes WHERE nome = 'Prancheta F.C.' LIMIT 1), 
    55000.00, 18,
    50, 92, 25, 65, 88, 75,
    NULL, NULL, 84, 80, 60, 88, 45.00, 85, 3, 'afastamento' -- 3 semanas de estaleiro
);