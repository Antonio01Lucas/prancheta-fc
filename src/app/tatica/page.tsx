"use client";

import { useState } from "react";
import { useJogadoresByClube } from "@/hooks/useJogadores";
import { plotPlayersOnPitch } from "@/lib/tacticsUtils";
import { Pitch } from "@/components/tatica/Pitch";
import { DraggableReserve } from "@/components/tatica/DraggableReserve";
import { Loader2 } from "lucide-react";
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import { Jogador } from "@/types/game";

export default function TaticaPage() {
  const { data: jogadores, isLoading, isError } = useJogadoresByClube(1);
  const [titulares, setTitulares] = useState<Jogador[]>([]);
  const [reservas, setReservas] = useState<Jogador[]>([]);
  const [isSynced, setIsSynced] = useState(false);

  // Sincroniza o estado local durante a renderização (padrão oficial do React para evitar useEffect cascata)
  if (jogadores && !isSynced) {
    setTitulares(jogadores.slice(0, 11));
    setReservas(jogadores.slice(11));
    setIsSynced(true);
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (isError || !jogadores) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-red-500">
        Erro ao carregar os dados táticos.
      </div>
    );
  }
  
  const plottedPlayers = plotPlayersOnPitch(titulares);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    // Se não soltou num alvo válido (ou soltou no vazio)
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    // Se arrastamos um reserva (active) para cima de um titular no campo (over)
    if (activeData?.type === 'reserve' && overData?.type === 'pitch') {
      const reservaPlayer = activeData.player as Jogador;
      const titularPlayer = overData.player as Jogador;

      // Troca! O titular vira reserva e o reserva vira titular
      setTitulares(prev => prev.map(t => t.id === titularPlayer.id ? reservaPlayer : t));
      setReservas(prev => prev.map(r => r.id === reservaPlayer.id ? titularPlayer : r));
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="p-6 h-full flex flex-col lg:flex-row gap-8 overflow-y-auto">
        
        {/* Lateral Esquerda - A Prancheta */}
        <div className="flex-1 flex flex-col items-center">
          <div className="w-full max-w-md text-left mb-6">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Prancheta Tática</h1>
            <p className="text-neutral-400 text-sm mt-1">
              Arraste jogadores do banco para o campo para substituir.
            </p>
          </div>
          
          <Pitch players={plottedPlayers} />
        </div>

        {/* Lateral Direita - Reservas */}
        <div className="w-full lg:w-80 flex flex-col gap-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-4 border-b border-neutral-800 pb-3">Banco de Reservas</h2>
            
            <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
              {reservas.length === 0 && (
                <p className="text-neutral-500 text-sm italic">Nenhum jogador no banco.</p>
              )}
              
              {reservas.map(reserva => (
                <DraggableReserve key={reserva.id} reserva={reserva} />
              ))}
            </div>
          </div>
        </div>

      </div>
    </DndContext>
  );
}
