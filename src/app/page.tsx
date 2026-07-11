"use client"; // Tela interativa com botões de ação

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

export default function MainMenuPage() {
  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center bg-zinc-950 p-4 text-zinc-50 overflow-hidden">
      {/* Detalhe estético de fundo: Linhas táticas simuladas com classes Tailwind canônicas */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-size-[16px_16px] mask-[radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      <div className="z-10 w-full max-w-sm text-center space-y-8">
        {/* LOGO / TÍTULO */}
        <div className="space-y-2">
          <div className="inline-block rounded-lg bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-400 border border-emerald-500/20">
            Alpha Build v0.1.0
          </div>
          <h1 className="text-4xl font-black tracking-tighter sm:text-5xl">
            PRANCHETA <span className="text-emerald-500">F.C.</span>
          </h1>
          <p className="text-sm text-zinc-400 font-medium">
            O simulador tático de gestão de futebol profissional
          </p>
        </div>

        {/* BOTÕES DE NAVEGAÇÃO DO MENU */}
        <nav className="flex flex-col gap-3">
          {/* Estilizamos o Link diretamente usando o utilitário do Shadcn */}
          <Link
            href="/select-club"
            className={buttonVariants({
              size: "lg",
              className:
                "w-full bg-emerald-500 hover:bg-emerald-600 font-bold tracking-wide text-zinc-950 shadow-lg shadow-emerald-500/10 transition-all text-center flex items-center justify-center",
            })}
          >
            Iniciar Nova Carreira
          </Link>

          {/* Carregar Jogo (Desativado temporariamente) */}
          <Button
            variant="outline"
            size="lg"
            className="w-full border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-50 cursor-not-allowed opacity-50"
            disabled
          >
            Carregar Carreira Salva
          </Button>

          {/* Configurações ou Créditos */}
          <Button
            variant="ghost"
            size="lg"
            className="w-full text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/30 text-xs"
          >
            Configurações do Simulador
          </Button>
        </nav>

        {/* FOOTER */}
        <footer className="text-[10px] text-zinc-600 tracking-wider font-mono">
          © {new Date().getFullYear()} PRANCHETA LABS. DESENVOLVIDO COM NEXT.JS
          & TAURI.
        </footer>
      </div>
    </div>
  );
}
