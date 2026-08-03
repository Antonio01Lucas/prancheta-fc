/**
 * 🏢 Interface que dita a estrutura de um Clube/Time no sistema.
 * Mapeia diretamente os campos criados no script '01_create_clubes.sql'.
 */
export interface Clube {
  id: number;
  nome: string;
  divisao: "A" | "B" | "C" | "D";

  // HUB 5.0 - Finanças e Fair Play Financeiro
  orcamento_transferencia: number;
  folha_salarial_atual: number;
  folha_salarial_maxima: number;
  em_recuperacao_judicial: boolean; // Controla crises políticas/financeiras

  // HUB 3.1 - Infraestrutura que afeta o rendimento biológico
  nivel_ct: number; // Escala de 1 a 5
  nivel_dm: number; // Escala de 1 a 5

  // HUB 4.0 - Identidade e Algoritmo de IA
  cor_primaria: string; // Código Hexadecimal (Ex: #FF0055)
  cor_secundaria: string; // Código Hexadecimal
  reputacao: number; // Escala de 1 a 100 (Peso de decisão da IA)

  created_at?: string;
}

/**
 * 🧤 Siglas das posições permitidas dentro da Match Engine do simulador.
 */
export type PosicaoAtleta =
  | "GR"
  | "DC"
  | "LE"
  | "LD"
  | "MC"
  | "MD"
  | "ME"
  | "AM"
  | "PL"
  | "PT";

/**
 * ⚽ Interface que blinda a estrutura de dados de um Jogador/Atleta.
 * Mapeia os dados estatísticos e biológicos do script '02_create_jogadores.sql'.
 */
export interface Jogador {
  id: number;
  nome: string;
  idade: number;
  posicao: PosicaoAtleta;
  clube_id: number | null; // Se for NULL, o jogador está desempregado (Agente Livre)

  // HUB 5.2 - Vínculo Contratual
  salario_semanal: number;
  meses_contrato_restantes: number;

  // 📊 HUB 3.2 - Macro-Atributos Combinados Visíveis (Escala 1-99)
  criacao: number;
  finalizacao: number;
  desarme: number;
  drible: number;
  jogo_aereo: number;
  stamina: number;

  // 🧤 Atributos Exclusivos para Guarda-Redes (Ficam nulos se for jogador de linha)
  paredon?: number | null;
  saida?: number | null;

  // 🧬 Atributos Ocultos de Segundo Plano (Apenas o motor do jogo lê)
  potencial_oculto: number;
  consistencia: number;
  propensao_lesao: number;
  jogos_grandes: number;

  // 🔋 Variáveis de Estado Biológico Dinâmico (Departamento Médico e Match Engine)
  forma_fisica: number; // Percentual de energia/condição física atual (FF %)
  teto_forma_fisica: number; // Limite máximo tolerado (reduzido se jogar no sacrifício)
  dias_lesado: number; // Tempo restante no estaleiro em dias
  tipo_impacto_clinico: "afastamento" | "sacrificio" | null;

  // ♟️ Tática
  is_titular: boolean; // Define se o jogador está entre os 11 titulares
  posicao_x?: number | null; // Coordenada X na tática livre
  posicao_y?: number | null; // Coordenada Y na tática livre

  created_at?: string;
}

/**
 * ⏳ Estado Global do Jogo (Data e Temporada)
 */
export interface GameState {
  id: number;
  data_atual: string; // YYYY-MM-DD
  temporada: number;
  updated_at?: string;
}

/**
 * 🎫 Evento ocorrido durante uma Partida (Match Engine)
 */
export interface MatchEvent {
  minuto: number;
  tipo: "gol_pro" | "gol_contra" | "cartao_amarelo" | "cartao_vermelho" | "lesao" | "info";
  jogador_id?: number | null; // ID do jogador envolvido, se aplicável
  mensagem: string; // Texto descritivo para narrar no painel
}

/**
 * 🏟️ Partida disputada pelo clube
 */
export interface Partida {
  id?: number;
  clube_id: number;
  adversario_nome: string;
  gols_pro: number;
  gols_contra: number;
  data_partida: string;
  eventos_json: MatchEvent[];
  created_at?: string;
}
