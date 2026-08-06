-- =========================================================================
-- PRANCHETA F.C. - HUB 7.0: CATEGORIAS DE BASE (SUB-20)
-- =========================================================================

-- 1. Estrutura do Banco
ALTER TABLE public.clubes
ADD COLUMN IF NOT EXISTS nivel_base INT NOT NULL DEFAULT 1 CHECK (nivel_base BETWEEN 1 AND 5);

ALTER TABLE public.jogadores
ADD COLUMN IF NOT EXISTS is_base BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Geração Inicial de Elencos Sub-20
-- Popula 26 jovens (15 a 19 anos) para CADA clube existente no jogo
DO $$
DECLARE
    clube RECORD;
    i INT;
    pos_idx INT;
    posicoes VARCHAR[] := ARRAY['GR', 'DC', 'LE', 'LD', 'MC', 'MD', 'ME', 'AM', 'PL', 'PT'];
    p_pos VARCHAR;
    p_idade INT;
    p_nome VARCHAR;
    p_ovr INT;
    p_potencial INT;
    primeiros_nomes VARCHAR[] := ARRAY['João', 'Pedro', 'Lucas', 'Mateus', 'Gabriel', 'Enzo', 'Davi', 'Arthur', 'Miguel', 'Theo', 'Heitor'];
    sobrenomes VARCHAR[] := ARRAY['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes'];
BEGIN
    FOR clube IN SELECT id, reputacao FROM public.clubes LOOP
        FOR i IN 1..26 LOOP
            -- Sorteios
            p_pos := posicoes[floor(random() * 10 + 1)];
            p_idade := floor(random() * 5) + 15; -- 15 a 19
            p_nome := primeiros_nomes[floor(random() * array_length(primeiros_nomes, 1) + 1)] || ' ' || sobrenomes[floor(random() * array_length(sobrenomes, 1) + 1)] || ' (Base)';
            
            -- OVR inicial baixo (20 a 40), Potencial dependente da reputação do clube (60 a 95)
            p_ovr := floor(random() * 20) + 20;
            p_potencial := floor(random() * (95 - 60 + 1)) + 60 + (clube.reputacao / 10);
            IF p_potencial > 99 THEN p_potencial := 99; END IF;

            INSERT INTO public.jogadores (
                nome, idade, posicao, clube_id, salario_semanal, meses_contrato_restantes,
                criacao, finalizacao, desarme, drible, jogo_aereo, stamina,
                paredon, saida, potencial_oculto, consistencia, propensao_lesao, jogos_grandes,
                forma_fisica, teto_forma_fisica, is_titular, is_base, satisfacao, is_listado, valor_mercado
            ) VALUES (
                p_nome, p_idade, p_pos, clube.id, 500.00, 36,
                p_ovr, p_ovr, p_ovr, p_ovr, p_ovr, floor(random() * 30 + 50),
                CASE WHEN p_pos = 'GR' THEN p_ovr ELSE NULL END, 
                CASE WHEN p_pos = 'GR' THEN p_ovr ELSE NULL END, 
                p_potencial, floor(random() * 40 + 30), floor(random() * 20 + 5), floor(random() * 40 + 30),
                100, 100, FALSE, TRUE, 100, FALSE, (p_ovr * p_ovr * 100) -- valor mercado simbólico inicial
            );
        END LOOP;
    END LOOP;
END;
$$;
