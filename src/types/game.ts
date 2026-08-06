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
  saldo_caixa: number;
  capacidade_estadio: number;
  precos_ingressos: {
    geral: number;
    arquibancada: number;
    cadeira: number;
    camarote: number;
  };
  socios_torcedores: number;

  // HUB 3.1 - Infraestrutura que afeta o rendimento biológico
  nivel_ct: number; // Escala de 1 a 5
  nivel_dm: number; // Escala de 1 a 5
  nivel_base: number; // Escala de 1 a 5 (Hub 7.0 - Base)

  // HUB 4.0 - Identidade e Algoritmo de IA
  cor_primaria: string; // Código Hexadecimal (Ex: #FF0055)
  cor_secundaria: string; // Código Hexadecimal
  reputacao: number; // Escala de 1 a 100 (Peso de decisão da IA)

  // HUB 8.0 - Instruções de Equipe (Tática Avançada)
  mentalidade: "ofensiva" | "equilibrada" | "defensiva";
  estilo_jogo: "posse" | "contra_ataque" | "padrao";
  intensidade: "alta" | "normal" | "baixa";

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

  // 💶 Mercado de Transferências (HUB 6.0)
  valor_mercado: number;
  satisfacao: number; // 0 a 100
  is_listado: boolean;

  // ♟️ Tática
  is_titular: boolean; // Define se o jogador está entre os 11 titulares
  is_base: boolean; // Define se o jogador é da categoria de base (Sub-20)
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

/**
 * 🤝 Negociação Assíncrona no Mercado de Transferências
 */
export interface Negociacao {
  id: number;
  jogador_id: number;
  clube_comprador_id: number;
  clube_vendedor_id: number | null;
  valor_transferencia: number;
  salario_oferecido: number;
  status: 'aguardando_clube' | 'aguardando_jogador' | 'recusada' | 'aceita' | 'concluida';
  data_resposta: string; // DATE (YYYY-MM-DD)
  mensagem_log?: string;
  created_at?: string;
  
  // Relacionamentos preenchidos nas queries
  jogador?: Jogador;
  clube_vendedor?: Clube;
}

/**
 * 👔 Membro da Comissão Técnica
 */
export interface StaffMember {
  id: number;
  clube_id: number | null;
  nome: string;
  cargo: 'auxiliar' | 'medico' | 'olheiro';
  nivel: number;
  salario_semanal: number;
  created_at?: string;
}
