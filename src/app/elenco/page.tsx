"use client";

import { useJogadoresByClube } from "@/hooks/useJogadores";
import { RosterTable } from "@/components/RosterTable";

export default function ElencoPage() {
  // Hardcoded clubeId = 1 for the first vertical slice
  const { data: jogadores, isLoading, isError } = useJogadoresByClube(1);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Plantel Principal</h1>
        <p className="text-neutral-400">
          Gerencie seus jogadores, salários e condição física.
        </p>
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
        <RosterTable jogadores={jogadores || []} />
      )}
    </div>
  );
}
