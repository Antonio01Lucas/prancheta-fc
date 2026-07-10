# 📋 Prancheta F.C. - Simulador Tático de Futebol (V3)

Bem-vindo ao repositório de desenvolvimento do **Prancheta F.C.**, um simulador tático estilo _Sports Manager_ desenvolvido para o público hardcore de PC. O jogo combina a agilidade clássica de menus de dados com a profundidade algorítmica de uma Match Engine estatística em tempo real.

---

## 🚀 Tech Stack & Arquitetura

O ecossistema foi projetado sob o conceito de **Web-to-Desktop**, garantindo uma fase de testes ágil via navegador e uma migração limpa para software local offline.

- **Front-end & UI:** Next.js (App Router), TypeScript (Tipagem Estrita), Tailwind CSS e Shadcn/UI.
- **Gestão de Estado & Cache:** TanStack Query (React Query).
- **Backend & Persistência (Fase Beta):** Supabase (PostgreSQL) e Supabase Auth.
- **Distribuição Desktop (Fase Final):** Tauri encapsulando o front-end e desviando as consultas para SQLite local.

> ⚠️ **Regra de Ouro do Projeto:** Isolamento Absoluto. A camada de UI (`/components`) e Roteamento (`/app`) nunca conversam diretamente com o Supabase. Toda a comunicação com a base de dados passa obrigatoriamente pela camada de abstração em `/services`.

---

## 📁 Estrutura de Pastas de Inicialização

O esqueleto do projeto está organizado para isolar a matemática pura da interface gráfica:

```text
src/
├── app/                  # Roteamento Next.js (Páginas limpas)
├── components/           # Componentes de UI (Shadcn + Customizados por HUB)
├── engines/              # Regras de Negócio / Matemática pura em TypeScript
├── hooks/                # Custom Hooks do TanStack Query para sincronização
└── services/             # Camada de Dados (Repository Pattern - Supabase/SQLite)
```
