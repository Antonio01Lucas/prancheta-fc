-- Criação da Tabela de Staff
CREATE TABLE IF NOT EXISTS public.membros_staff (
    id SERIAL PRIMARY KEY,
    clube_id INT REFERENCES public.clubes(id) ON DELETE SET NULL, -- Se NULL, está desempregado
    nome VARCHAR(100) NOT NULL,
    cargo VARCHAR(30) NOT NULL, -- 'auxiliar', 'medico', 'olheiro'
    nivel INT NOT NULL CHECK (nivel BETWEEN 1 AND 20),
    salario_semanal NUMERIC(10,2) NOT NULL DEFAULT 1000.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.membros_staff ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Permitir leitura de todos os staff" ON public.membros_staff FOR SELECT USING (true);
CREATE POLICY "Permitir alteracao staff anon" ON public.membros_staff FOR ALL USING (true) WITH CHECK (true);

-- Criar a função para garantir apenas 1 cargo por clube usando um gatilho
CREATE OR REPLACE FUNCTION check_staff_limit()
RETURNS TRIGGER AS $$
DECLARE
    count_cargo INT;
BEGIN
    -- Se estiver desempregado, deixa passar
    IF NEW.clube_id IS NULL THEN
        RETURN NEW;
    END IF;

    -- Verifica quantos membros o clube já tem neste cargo
    SELECT COUNT(*) INTO count_cargo
    FROM public.membros_staff
    WHERE clube_id = NEW.clube_id AND cargo = NEW.cargo AND id != NEW.id;

    IF count_cargo > 0 THEN
        RAISE EXCEPTION 'O clube já possui um profissional no cargo de %', NEW.cargo;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_check_staff_limit ON public.membros_staff;
CREATE TRIGGER trigger_check_staff_limit
BEFORE INSERT OR UPDATE ON public.membros_staff
FOR EACH ROW EXECUTE FUNCTION check_staff_limit();

-- Popular alguns profissionais genéricos
DO $$
DECLARE
    i INT;
    cargo_str VARCHAR;
    nome_str VARCHAR;
    lvl INT;
    salario NUMERIC;
BEGIN
    FOR i IN 1..30 LOOP
        -- Define o cargo
        IF i <= 10 THEN cargo_str := 'auxiliar'; END IF;
        IF i > 10 AND i <= 20 THEN cargo_str := 'medico'; END IF;
        IF i > 20 THEN cargo_str := 'olheiro'; END IF;

        -- Gera um nome
        nome_str := (ARRAY['Carlos', 'Roberto', 'Luiz', 'Fernando', 'Marcos', 'Paulo', 'Ricardo', 'Sérgio', 'Marcelo', 'Eduardo'])[floor(random() * 10 + 1)] || ' ' ||
                    (ARRAY['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes'])[floor(random() * 10 + 1)];

        -- Nível aleatório (5 a 20)
        lvl := floor(random() * (20 - 5 + 1) + 5);

        -- Salário baseado no nível
        salario := lvl * 800; -- lvl 20 = 16k/semana, lvl 5 = 4k/semana

        INSERT INTO public.membros_staff (nome, cargo, nivel, salario_semanal)
        VALUES (nome_str, cargo_str, lvl, salario);
    END LOOP;
END;
$$;

-- Notifica o PostgREST para atualizar o schema cache
NOTIFY pgrst, 'reload schema';
