import { useDraggable } from '@dnd-kit/core';
import { Jogador } from "@/types/game";

interface DraggableReserveProps {
  reserva: Jogador;
}

export function DraggableReserve({ reserva }: DraggableReserveProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `reserva-${reserva.id}`,
    data: { player: reserva, type: 'reserve' }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.8 : 1,
    boxShadow: isDragging ? '0 10px 15px -3px rgb(0 0 0 / 0.5)' : 'none',
  } : undefined;

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...listeners} 
      {...attributes}
      className="flex justify-between items-center bg-neutral-950 p-3 rounded-lg border border-neutral-800 hover:border-neutral-600 transition-colors cursor-grab active:cursor-grabbing relative"
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-neutral-800 rounded-full flex items-center justify-center border border-neutral-700">
          <span className="text-xs font-bold text-neutral-300">{reserva.posicao}</span>
        </div>
        <span className="text-sm font-medium text-neutral-200">
          {reserva.nome.split(" ")[0]} {reserva.nome.split(" ")[reserva.nome.split(" ").length - 1][0]}.
        </span>
      </div>
      <div className={`text-xs font-bold ${reserva.forma_fisica >= 90 ? 'text-emerald-400' : 'text-yellow-400'}`}>
        {reserva.forma_fisica}%
      </div>
    </div>
  );
}
