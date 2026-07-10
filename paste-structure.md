src/
├── app/ # 🌐 APENAS ROTEAMENTO (Next.js)
│ ├── page.tsx # Login / HUB 0 (Criação do Treinador)
│ ├── mesa/ # HUB 3 (Mesa do Treinador / Home)
│ │ └── page.tsx
│ ├── elenco/ # HUB 3.2 (Planilha de Atletas)
│ │ └── page.tsx
│ └── tatica/ # HUB 4.0 (Quadro Tático)
│ └── page.tsx
│
├── components/ # 🎨 INTERFACE VISUAL (Shadcn/UI + Custom)
│ ├── ui/ # Aqui o Shadcn vai descarregar (Table, Button, etc.)
│ ├── mesa/ # Componentes exclusivos da Home (Ex: PainelDeEmails.tsx)
│ └── elenco/ # Componentes exclusivos do Elenco (Ex: TabelaAtletas.tsx)
│
├── engines/ # 🧮 ENGINE DO JOGO (Pure TypeScript - Sem UI, Sem DB)
│ ├── matchEngine.ts # O processador de texto dos 90 minutos
│ ├── sofascore.ts # A fórmula matemática de notas (1.0 a 10.0)
│ └── medical.ts # O cálculo de fadiga muscular e lesões
│
├── hooks/ # 🔄 SINCRONIZAÇÃO (TanStack Query Hooks)
│ ├── useClube.ts # Hook para buscar e atualizar dados do time
│ └── useElenco.ts # Hook para gerenciar o plantel ativo
│
└── services/ # 💾 CAMADA DE DADOS (A "Ponte" com o Supabase)
├── supabaseClient.ts # Inicialização do cliente Supabase
├── clubeService.ts # Chamadas de API puras pro banco (Select, Update)
└── elencoService.ts # Chamadas puras relacionados aos atletas
