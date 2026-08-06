"use client";

import { useState } from "react";
import { useJogadoresByClube } from "@/hooks/useJogadores";
import { RosterTable } from "@/components/RosterTable";
import { Button } from "@/components/ui/button";
import { Jogador } from "@/types/game";
import { useClube } from "@/hooks/useClube";

type FilterType = "Todos" | "Goleiros" | "Defensores" | "Meias" | "Atacantes";

export default function ElencoPage() {
  const { data: clube } = useClube();
  const { data: jogadores, isLoading, isError } = useJogadoresByClube(clube?.id || 0);
  const [activeFilter, setActiveFilter] = useState<FilterType>("Todos");

  const getFilteredJogadores = () => {
    if (!jogadores) return [];
    
    switch (activeFilter) {
      case "Goleiros":
        return jogadores.filter((j: Jogador) => j.posicao === "GR");
      case "Defensores":
        return jogadores.filter((j: Jogador) => ["DC", "LE", "LD"].includes(j.posicao));
      case "Meias":
        return jogadores.filter((j: Jogador) => ["MC", "MD", "ME", "AM"].includes(j.posicao));
      case "Atacantes":
        return jogadores.filter((j: Jogador) => ["PT", "PL"].includes(j.posicao));
      default:
        return jogadores;
    }
  };

  const filters: FilterType[] = ["Todos", "Goleiros", "Defensores", "Meias", "Atacantes"];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Plantel Principal</h1>
        <p className="text-neutral-400">
          Gerencie seus jogadores, salários e condição física.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Button
            key={filter}
            variant={activeFilter === filter ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveFilter(filter)}
            className={
              activeFilter === filter
                ? "bg-emerald-600 hover:bg-emerald-500 text-white border-transparent"
                : "bg-neutral-900 border-neutral-700 text-neutral-400 hover:text-white hover:bg-neutral-800"
            }
          >
            {filter}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex h-32 items-center justify-center rounded-md border border-neutral-800 bg-neutral-900/50">
          <p className="text-neutral-400 animate-pulse">Carregando dados do plantel...</p>
        </div>
      ) : isError ? (
        <div className="flex h-32 items-center justify-center rounded-md border border-red-900/50 bg-red-900/10">
          <p className="text-red-400">Erro ao carregar o plantel. Tente novamente.</p>
        </div>
      ) : (
        <RosterTable jogadores={getFilteredJogadores()} />
      )}
    </div>
  );
}
