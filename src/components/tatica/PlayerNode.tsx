import { useDroppable, useDraggable } from '@dnd-kit/core';
import { PlottedPlayer } from "@/lib/tacticsUtils";

interface PlayerNodeProps {
  player: PlottedPlayer;
  onClick?: () => void;
}

export function PlayerNode({ player, onClick }: PlayerNodeProps) {
  // Configurando o Droppable (Alvo onde podemos soltar jogadores para trocar)
  const { isOver, setNodeRef: setDroppableRef } = useDroppable({
    id: `pitch-${player.id}`,
    data: { player, type: 'pitch' }
  });

  // Configurando o Draggable (Permite arrastar o jogador pelo campo)
  const { attributes, listeners, setNodeRef: setDraggableRef, transform, isDragging } = useDraggable({
    id: `drag-pitch-${player.id}`,
    data: { player, type: 'pitch' }
  });

  // Combinando as referências (o node é tanto droppable quanto draggable)
  const setNodeRef = (node: HTMLElement | null) => {
    setDroppableRef(node);
    setDraggableRef(node);
  };

  // Cores de camisa baseadas na forma física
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

  const style = {
    left: `${player.x}%`,
    top: `${player.y}%`,
    transform: transform 
      ? `translate(calc(-50% + ${transform.x}px), calc(-50% + ${transform.y}px))` 
      : 'translate(-50%, -50%)',
    zIndex: isDragging || isOver ? 50 : 10,
  };

  return (
    <div 
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`absolute flex flex-col items-center justify-center group cursor-grab active:cursor-grabbing transition-colors duration-200 ${isOver ? 'scale-125' : ''} ${isDragging ? 'opacity-70 scale-110' : ''}`}
      style={style}
      onClick={onClick}
    >
      <div 
        className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg bg-neutral-900 border-2 transition-all ${healthBorder} ${isOver ? 'bg-neutral-800 border-indigo-500 shadow-indigo-500/50 shadow-xl' : 'group-hover:scale-110'}`}
      >
        <span className="text-xs font-bold text-neutral-100">{player.posicao}</span>
      </div>
      
      <div className="mt-1 bg-black/90 px-2 py-0.5 rounded text-[10px] font-medium text-neutral-200 whitespace-nowrap shadow-sm border border-neutral-800 pointer-events-none">
        {shortName}
      </div>
      
      <div className={`text-[10px] font-extrabold mt-0.5 drop-shadow-md pointer-events-none ${healthText}`}>
        {player.forma_fisica}%
      </div>
    </div>
  );
}
