-- =========================================================================
-- PRANCHETA F.C. - HUB 7.0: ENGINE DE DESENVOLVIMENTO DA BASE (SUB-20)
-- =========================================================================

-- 1. Evolução Semanal da Base
-- Deve ser chamada periodicamente pela Engine de Tempo (ex: a cada domingo)
CREATE OR REPLACE FUNCTION evoluir_base()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    j RECORD;
    clube_nivel INT;
    ganho NUMERIC;
BEGIN
    FOR j IN SELECT id, clube_id, potencial_oculto, criacao FROM public.jogadores WHERE is_base = TRUE AND clube_id IS NOT NULL LOOP
        -- Se já chegou no potencial oculto, não evolui mais na base
        IF j.criacao >= j.potencial_oculto THEN
            CONTINUE;
        END IF;

        -- Pega o nível da base do clube
        SELECT nivel_base INTO clube_nivel FROM public.clubes WHERE id = j.clube_id;

        -- O ganho é aleatório, mas enviesado positivamente pelo nível da base
        -- Ex: Nível 1 ganha 0.1 a 0.3 por semana. Nível 5 ganha 0.5 a 1.2 por semana.
        ganho := (random() * (clube_nivel * 0.2)) + 0.1;

        -- Aplica o ganho (usamos o campo 'criacao' como referência pro OVR geral nesse mock, mas ideal é dar update em tudo)
        UPDATE public.jogadores
        SET 
            criacao = LEAST(potencial_oculto, criacao + ganho),
            finalizacao = LEAST(potencial_oculto, finalizacao + ganho),
            desarme = LEAST(potencial_oculto, desarme + ganho),
            drible = LEAST(potencial_oculto, drible + ganho),
            jogo_aereo = LEAST(potencial_oculto, jogo_aereo + ganho),
            valor_mercado = valor_mercado + (ganho * 100000) -- valoriza conforme melhora
        WHERE id = j.id;
    END LOOP;
END;
$$;

-- 2. Fornada Anual (Youth Intake)
-- Roda todo dia 1 de Janeiro
CREATE OR REPLACE FUNCTION fornada_anual(ano_atual INT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    c RECORD;
    velhos RECORD;
    vagas_abertas INT;
    i INT;
    p_pos VARCHAR;
    posicoes VARCHAR[] := ARRAY['GR', 'DC', 'LE', 'LD', 'MC', 'MD', 'ME', 'AM', 'PL', 'PT'];
    primeiros_nomes VARCHAR[] := ARRAY['João', 'Pedro', 'Lucas', 'Mateus', 'Gabriel', 'Enzo', 'Davi', 'Arthur', 'Miguel', 'Theo', 'Heitor'];
    sobrenomes VARCHAR[] := ARRAY['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes'];
    p_ovr INT;
    p_potencial INT;
BEGIN
    -- 1. Envelhecer todos os jogadores da base em 1 ano
    UPDATE public.jogadores SET idade = idade + 1 WHERE is_base = TRUE;

    -- 2. Dispensar / Promover jogadores que fizeram 20 anos
    FOR velhos IN SELECT id, criacao, potencial_oculto, clube_id FROM public.jogadores WHERE is_base = TRUE AND idade >= 20 LOOP
        IF velhos.criacao >= 50 THEN
            -- Promove pro profissional automaticamente se for bom
            UPDATE public.jogadores SET is_base = FALSE, salario_semanal = 2000.00, valor_mercado = valor_mercado * 2 WHERE id = velhos.id;
        ELSE
            -- Dispensa
            DELETE FROM public.jogadores WHERE id = velhos.id;
        END IF;
    END LOOP;

    -- 3. Injetar novos jogadores de 15 anos para repor as vagas (garantindo 26 na base)
    FOR c IN SELECT id, reputacao FROM public.clubes LOOP
        SELECT 26 - COUNT(*) INTO vagas_abertas FROM public.jogadores WHERE is_base = TRUE AND clube_id = c.id;

        IF vagas_abertas > 0 THEN
            FOR i IN 1..vagas_abertas LOOP
                p_pos := posicoes[floor(random() * 10 + 1)];
                p_ovr := floor(random() * 20) + 20;
                p_potencial := floor(random() * (95 - 60 + 1)) + 60 + (c.reputacao / 10);
                IF p_potencial > 99 THEN p_potencial := 99; END IF;

                INSERT INTO public.jogadores (
                    nome, idade, posicao, clube_id, salario_semanal, meses_contrato_restantes,
                    criacao, finalizacao, desarme, drible, jogo_aereo, stamina,
                    paredon, saida, potencial_oculto, consistencia, propensao_lesao, jogos_grandes,
                    forma_fisica, teto_forma_fisica, is_titular, is_base, satisfacao, is_listado, valor_mercado
                ) VALUES (
                    primeiros_nomes[floor(random() * array_length(primeiros_nomes, 1) + 1)] || ' ' || sobrenomes[floor(random() * array_length(sobrenomes, 1) + 1)] || ' (Base)', 
                    15, p_pos, c.id, 500.00, 36,
                    p_ovr, p_ovr, p_ovr, p_ovr, p_ovr, floor(random() * 30 + 50),
                    CASE WHEN p_pos = 'GR' THEN p_ovr ELSE NULL END, 
                    CASE WHEN p_pos = 'GR' THEN p_ovr ELSE NULL END, 
                    p_potencial, floor(random() * 40 + 30), floor(random() * 20 + 5), floor(random() * 40 + 30),
                    100, 100, FALSE, TRUE, 100, FALSE, (p_ovr * p_ovr * 100)
                );
            END LOOP;
        END IF;
    END LOOP;
END;
$$;
