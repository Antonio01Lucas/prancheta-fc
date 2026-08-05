-- =========================================================================
-- PRANCHETA F.C. - HUB 6.0: MOTOR DE TRANSFERÊNCIAS (IA DOS NPCs)
-- =========================================================================

CREATE OR REPLACE FUNCTION processar_negociacoes(hoje DATE)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    negociacao RECORD;
    jogador RECORD;
    clube_vendedor RECORD;
    clube_comprador RECORD;
    valor_exigido NUMERIC;
    salario_exigido NUMERIC;
    fator_reputacao NUMERIC;
BEGIN
    -- Loop em todas as negociações pendentes para HOJE ou dias anteriores
    FOR negociacao IN 
        SELECT * FROM public.negociacoes 
        WHERE data_resposta <= hoje AND status IN ('aguardando_clube', 'aguardando_jogador', 'aceita')
    LOOP
        -- Buscar dados completos
        SELECT * INTO jogador FROM public.jogadores WHERE id = negociacao.jogador_id;
        SELECT * INTO clube_comprador FROM public.clubes WHERE id = negociacao.clube_comprador_id;
        
        -- Se não tiver clube vendedor (Agente Livre), pula direto pro jogador
        IF negociacao.clube_vendedor_id IS NULL AND negociacao.status = 'aguardando_clube' THEN
            UPDATE public.negociacoes 
            SET status = 'aguardando_jogador', data_resposta = hoje + 1
            WHERE id = negociacao.id;
            CONTINUE;
        END IF;

        IF negociacao.status = 'aguardando_clube' THEN
            SELECT * INTO clube_vendedor FROM public.clubes WHERE id = negociacao.clube_vendedor_id;
            
            -- Lógica da IA do Clube Vendedor:
            -- Se o jogador estiver listado, aceita até 80% do valor de mercado.
            -- Se for titular/importante, cobra 120% a 200%.
            IF jogador.is_listado THEN
                valor_exigido := jogador.valor_mercado * 0.8;
            ELSE
                valor_exigido := jogador.valor_mercado * 1.3;
            END IF;

            IF negociacao.valor_transferencia >= valor_exigido THEN
                -- Clube aceita, agora é com o jogador!
                UPDATE public.negociacoes 
                SET status = 'aguardando_jogador', 
                    data_resposta = hoje + 2,
                    mensagem_log = 'O clube aceitou a proposta. Agora negociando com o atleta...'
                WHERE id = negociacao.id;
            ELSE
                -- Clube recusa
                UPDATE public.negociacoes 
                SET status = 'recusada', 
                    mensagem_log = 'O ' || clube_vendedor.nome || ' recusou a proposta financeira pelo passe.'
                WHERE id = negociacao.id;
                
                -- Se recusou proposta de time melhor, jogador pode ficar insatisfeito
                IF clube_comprador.reputacao > clube_vendedor.reputacao THEN
                    UPDATE public.jogadores SET satisfacao = GREATEST(0, satisfacao - 15) WHERE id = jogador.id;
                END IF;
            END IF;

        ELSIF negociacao.status = 'aguardando_jogador' THEN
            -- Lógica da IA do Jogador:
            -- Salário exigido depende da reputação do clube que está comprando.
            -- Se a reputação for alta, aceita menos. Se for baixa, quer ganhar mais (mercenário).
            
            -- Base: Salário atual (ou mercado base se for agente livre)
            IF jogador.clube_id IS NOT NULL THEN
                salario_exigido := jogador.salario_semanal * 1.1; -- Quer sempre um aumento de 10%
            ELSE
                salario_exigido := (jogador.valor_mercado / 1000) * 0.5; -- Chute de base para agentes livres
            END IF;

            -- Desconta se for um clube gigante, aumenta se for minúsculo
            fator_reputacao := (100.0 - clube_comprador.reputacao) / 100.0; -- Ex: rep 80 = 0.2
            salario_exigido := salario_exigido + (salario_exigido * fator_reputacao);

            IF negociacao.salario_oferecido >= salario_exigido THEN
                -- Jogador aceitou! 
                -- Executar Transferência
                
                -- Verificar se o clube comprador tem saldo
                IF clube_comprador.saldo_caixa >= negociacao.valor_transferencia THEN
                    
                    -- 1. Tira o dinheiro do comprador
                    UPDATE public.clubes SET saldo_caixa = saldo_caixa - negociacao.valor_transferencia WHERE id = clube_comprador.id;
                    
                    -- 2. Dá o dinheiro pro vendedor (se houver)
                    IF negociacao.clube_vendedor_id IS NOT NULL THEN
                        UPDATE public.clubes SET saldo_caixa = saldo_caixa + (negociacao.valor_transferencia * 0.9) WHERE id = negociacao.clube_vendedor_id;
                    END IF;
                    
                    -- 3. Transfere o jogador e atualiza o salário/contrato
                    UPDATE public.jogadores 
                    SET clube_id = clube_comprador.id,
                        salario_semanal = negociacao.salario_oferecido,
                        meses_contrato_restantes = 24, -- Assume contrato de 2 anos
                        satisfacao = 100,
                        is_listado = false
                    WHERE id = jogador.id;

                    -- 4. Marca negociação como concluída
                    UPDATE public.negociacoes 
                    SET status = 'concluida', 
                        mensagem_log = 'Transferência concluída com sucesso! Jogador já está no CT.'
                    WHERE id = negociacao.id;

                    -- 5. Cancela qualquer outra negociação pendente para este jogador
                    UPDATE public.negociacoes 
                    SET status = 'recusada',
                        mensagem_log = 'O jogador assinou com outro clube.'
                    WHERE jogador_id = jogador.id AND status IN ('aguardando_clube', 'aguardando_jogador') AND id != negociacao.id;

                ELSE
                    -- Calote do clube (acabou o dinheiro enquanto o jogador pensava)
                    UPDATE public.negociacoes 
                    SET status = 'recusada', 
                        mensagem_log = 'A transferência melou! O ' || clube_comprador.nome || ' não tem saldo em caixa suficiente.'
                    WHERE id = negociacao.id;
                END IF;

            ELSE
                -- Jogador recusou o salário
                UPDATE public.negociacoes 
                SET status = 'recusada', 
                    mensagem_log = jogador.nome || ' achou a oferta salarial baixa demais e encerrou as conversas.'
                WHERE id = negociacao.id;
            END IF;
        END IF;

    END LOOP;
END;
$$;
