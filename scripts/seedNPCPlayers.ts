import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // Pode usar a secret no env se der erro de RLS, mas anon funciona pois habilitamos public access
);

const firstNames = ["João", "Pedro", "Lucas", "Mateus", "Gabriel", "Enzo", "Valentim", "Davi", "Arthur", "Miguel", "Theo", "Heitor", "Gael", "Bernardo", "Guilherme", "Rafael", "Felipe", "Gustavo", "Thiago", "Diego"];
const lastNames = ["Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Alves", "Pereira", "Lima", "Gomes", "Costa", "Ribeiro", "Martins", "Carvalho", "Almeida", "Lopes", "Soares", "Fernandes", "Vieira", "Barbosa"];
const pos = ['GR', 'DC', 'LE', 'LD', 'MC', 'MD', 'ME', 'AM', 'PL', 'PT'];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomName() {
  return `${firstNames[randomInt(0, firstNames.length - 1)]} ${lastNames[randomInt(0, lastNames.length - 1)]}`;
}

async function seedNPC() {
  console.log("Buscando clubes (exceto o ID 2 - Prancheta)...");
  const { data: clubes, error: errClubes } = await supabase.from("clubes").select("id, reputacao").neq("id", 2);
  
  if (errClubes) {
    console.error("Erro ao buscar clubes", errClubes);
    return;
  }

  const jogadores = [];

  for (const clube of clubes) {
    // 15 jogadores por clube
    for (let i = 0; i < 15; i++) {
      const p = pos[randomInt(0, pos.length - 1)];
      const isGR = p === 'GR';
      const age = randomInt(17, 35);
      
      // Reputação maior gera atributos base maiores
      const baseAttr = randomInt(30, 60) + (clube.reputacao * 0.3); 

      const ovrCalc = () => Math.min(99, Math.max(1, Math.floor(baseAttr + randomInt(-10, 20))));

      const j = {
        nome: getRandomName(),
        idade: age,
        posicao: p,
        clube_id: clube.id,
        salario_semanal: Math.floor((baseAttr * 500) + randomInt(1000, 5000)),
        meses_contrato_restantes: randomInt(12, 48),
        
        criacao: ovrCalc(),
        finalizacao: ovrCalc(),
        desarme: ovrCalc(),
        drible: ovrCalc(),
        jogo_aereo: ovrCalc(),
        stamina: randomInt(60, 99),
        
        paredon: isGR ? ovrCalc() : null,
        saida: isGR ? ovrCalc() : null,
        
        potencial_oculto: randomInt(60, 99),
        consistencia: randomInt(30, 99),
        propensao_lesao: randomInt(1, 40),
        jogos_grandes: randomInt(30, 99),
        
        forma_fisica: 100,
        teto_forma_fisica: 100,
        dias_lesado: 0,
        
        is_titular: i < 11,
        
        // HUB 6.0
        satisfacao: 100,
        is_listado: Math.random() > 0.9, // 10% de chance de estar na lista
      };

      jogadores.push(j);
    }
  }

  // Agentes Livres (Clube ID nulo)
  for (let i = 0; i < 30; i++) {
    const p = pos[randomInt(0, pos.length - 1)];
    const isGR = p === 'GR';
    const age = randomInt(19, 38);
    const baseAttr = randomInt(40, 70); 
    const ovrCalc = () => Math.min(99, Math.max(1, Math.floor(baseAttr + randomInt(-10, 20))));
    
    jogadores.push({
      nome: getRandomName() + ' (Livre)',
      idade: age,
      posicao: p,
      clube_id: null,
      salario_semanal: Math.floor((baseAttr * 300) + randomInt(1000, 3000)),
      meses_contrato_restantes: 12, // exigência salarial base
      
      criacao: ovrCalc(),
      finalizacao: ovrCalc(),
      desarme: ovrCalc(),
      drible: ovrCalc(),
      jogo_aereo: ovrCalc(),
      stamina: randomInt(60, 99),
      
      paredon: isGR ? ovrCalc() : null,
      saida: isGR ? ovrCalc() : null,
      
      potencial_oculto: randomInt(60, 99),
      consistencia: randomInt(30, 99),
      propensao_lesao: randomInt(1, 40),
      jogos_grandes: randomInt(30, 99),
      
      forma_fisica: 100,
      teto_forma_fisica: 100,
      dias_lesado: 0,
      
      is_titular: false,
      satisfacao: 100,
      is_listado: true,
    });
  }

  console.log(`Inserindo ${jogadores.length} jogadores nos NPCs...`);
  
  // Inserir em lotes para não dar timeout
  const lote = 50;
  for (let i = 0; i < jogadores.length; i += lote) {
    const chunk = jogadores.slice(i, i + lote);
    const { error: errInsert } = await supabase.from('jogadores').insert(chunk);
    if (errInsert) {
      console.error(`Erro no lote ${i}`, errInsert);
    } else {
      console.log(`Lote ${i} inserido!`);
    }
  }

  console.log("Atualizando valores de mercado da base toda...");
  await supabase.rpc('processar_negociacoes', { hoje: '2026-01-01' }); // só um dummie call 
  // Na verdade, vou calcular o valor de mercado direto no banco com um SQL cru ou via update.
  console.log("Concluído. Por favor, rode o script 13_create_transfer_market.sql DE NOVO no Supabase para recalcular o valor_mercado dos novos.");
}

seedNPC();
