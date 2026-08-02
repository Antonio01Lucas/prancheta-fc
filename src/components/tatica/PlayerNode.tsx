import { useDroppable } from '@dnd-kit/core';
import { PlottedPlayer } from "@/lib/tacticsUtils";

interface PlayerNodeProps {
  player: PlottedPlayer;
  onClick?: () => void;
}

export function PlayerNode({ player, onClick }: PlayerNodeProps) {
  // Configurando o Droppable (Alvo onde podemos soltar jogadores)
  const { isOver, setNodeRef } = useDroppable({
    id: `pitch-${player.id}`,
    data: { player, type: 'pitch' }
  });

  // Cores de camisa baseadas na forma física para dar um feedback visual imediato
  const healthBorder = player.forma_fisica >= 90 ? "border-emerald-500" 
                     : player.forma_fisica >= 70 ? "border-yellow-500" 
                     : "border-red-500";
                     
  const healthText = player.forma_fisica >= 90 ? "text-emerald-400" 
                   : player.forma_fisica >= 70 ? "text-yellow-400" 
                   : "text-red-400";

  // Nome abreviado (Ex: "João Silva" -> "J. Silva")
  const nameParts = player.nome.split(" ");
  const shortName = nameParts.length > 1 
    ? `${nameParts[0][0]}. ${nameParts[nameParts.length - 1]}`
    : player.nome;

  return (
    <div 
      ref={setNodeRef}
      className={`absolute flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 z-10 group cursor-pointer transition-all duration-200 ${isOver ? 'scale-125 z-50' : ''}`}
      style={{ left: `${player.x}%`, top: `${player.y}%` }}
      onClick={onClick}
    >
      <div 
        className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg bg-neutral-900 border-2 transition-colors ${healthBorder} ${isOver ? 'bg-neutral-800 border-indigo-500 shadow-indigo-500/50 shadow-xl' : 'group-hover:scale-110'}`}
      >
        <span className="text-xs font-bold text-neutral-100">{player.posicao}</span>
      </div>
      
      <div className="mt-1 bg-black/90 px-2 py-0.5 rounded text-[10px] font-medium text-neutral-200 whitespace-nowrap shadow-sm border border-neutral-800">
        {shortName}
      </div>
      
      <div className={`text-[10px] font-extrabold mt-0.5 drop-shadow-md ${healthText}`}>
        {player.forma_fisica}%
      </div>
    </div>
  );
}
