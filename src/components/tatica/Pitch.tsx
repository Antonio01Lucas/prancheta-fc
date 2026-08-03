import { PlottedPlayer } from "@/lib/tacticsUtils";
import { PlayerNode } from "./PlayerNode";
import { useDroppable } from '@dnd-kit/core';

interface PitchProps {
  players: PlottedPlayer[];
}

export function Pitch({ players }: PitchProps) {
  const { setNodeRef } = useDroppable({
    id: 'pitch-board',
    data: { type: 'pitch-board' }
  });

  return (
    <div 
      ref={setNodeRef}
      className="relative w-full max-w-md mx-auto aspect-2/3 bg-emerald-900/40 border-4 border-neutral-800 rounded-lg overflow-hidden shadow-2xl"
    >
      {/* Gramado Textura Simples */}
      <div className="absolute inset-0 opacity-10 mix-blend-overlay" style={{
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 10%, #000 10%, #000 20%)"
      }} />

      {/* Linha de meio-campo */}
      <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/20 transform -translate-y-1/2" />
      
      {/* Círculo central */}
      <div className="absolute top-1/2 left-1/2 w-24 h-24 rounded-full border-2 border-white/20 transform -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 rounded-full bg-white/40 transform -translate-x-1/2 -translate-y-1/2" />

      {/* Área grande (Defesa - Nosso Gol) */}
      <div className="absolute bottom-0 left-1/2 w-1/2 h-[15%] border-2 border-b-0 border-white/20 transform -translate-x-1/2" />
      <div className="absolute bottom-0 left-1/2 w-[20%] h-[5%] border-2 border-b-0 border-white/20 transform -translate-x-1/2" />
      
      {/* Área grande (Ataque - Gol Adversário) */}
      <div className="absolute top-0 left-1/2 w-1/2 h-[15%] border-2 border-t-0 border-white/20 transform -translate-x-1/2" />
      <div className="absolute top-0 left-1/2 w-[20%] h-[5%] border-2 border-t-0 border-white/20 transform -translate-x-1/2" />
      
      {/* Meia lua (Defesa) */}
      <div className="absolute bottom-[15%] left-1/2 w-16 h-16 rounded-full border-2 border-white/20 transform -translate-x-1/2 translate-y-1/2" style={{ clipPath: 'inset(0 0 50% 0)' }} />

      {/* Meia lua (Ataque) */}
      <div className="absolute top-[15%] left-1/2 w-16 h-16 rounded-full border-2 border-white/20 transform -translate-x-1/2 -translate-y-1/2" style={{ clipPath: 'inset(50% 0 0 0)' }} />

      {/* Renderizando Titulares */}
      {players.map(player => (
        <PlayerNode key={player.id} player={player} />
      ))}
    </div>
  );
}
