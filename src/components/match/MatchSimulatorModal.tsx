"use client";

import { useEffect, useState, useRef } from "react";
import { MatchSimulationResult } from "@/engines/matchEngine";
import { Button } from "@/components/ui/button";
import { ActivitySquare, CheckCircle, Clock } from "lucide-react";

interface MatchSimulatorModalProps {
  simulationData: MatchSimulationResult;
  onClose: () => void;
}

export function MatchSimulatorModal({ simulationData, onClose }: MatchSimulatorModalProps) {
  const [currentMinute, setCurrentMinute] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { partida } = simulationData;
  const isFinished = currentMinute >= 90;

  // Calculando eventos e placar em tempo real
  const displayedEvents = partida.eventos_json.filter(e => e.minuto <= currentMinute);
  const currentGolsPro = displayedEvents.filter(e => e.tipo === "gol_pro").length;
  const currentGolsContra = displayedEvents.filter(e => e.tipo === "gol_contra").length;

  useEffect(() => {
    if (currentMinute > 90) return;

    const interval = setInterval(() => {
      setCurrentMinute(prev => prev + 1);
    }, 150); // 150ms por minuto (aprox 13.5 segundos para o jogo todo)

    return () => clearInterval(interval);
  }, [currentMinute]);

  useEffect(() => {
    // Rolar para o fundo quando novos eventos aparecerem
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayedEvents]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col h-[80vh]">
        
        {/* Header - Placar */}
        <div className="bg-neutral-950 p-6 flex flex-col items-center border-b border-neutral-800 shrink-0">
          <div className="flex items-center gap-2 text-emerald-500 mb-2">
            <Clock className="w-5 h-5" />
            <span className="font-mono font-bold text-lg">{currentMinute}&apos;</span>
          </div>
          
          <div className="flex items-center justify-center gap-6 w-full">
            <div className="flex-1 text-right">
              <h2 className="text-2xl font-bold text-white">Prancheta F.C.</h2>
            </div>
            
            <div className="bg-neutral-800 px-6 py-2 rounded-xl border border-neutral-700 flex items-center gap-4 shadow-inner">
              <span className="text-4xl font-extrabold text-emerald-400">{currentGolsPro}</span>
              <span className="text-xl text-neutral-500">X</span>
              <span className="text-4xl font-extrabold text-red-400">{currentGolsContra}</span>
            </div>
            
            <div className="flex-1 text-left">
              <h2 className="text-2xl font-bold text-neutral-300">{partida.adversario_nome}</h2>
            </div>
          </div>
        </div>

        {/* Corpo - Narração (Feed de Eventos) */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-4 bg-linear-to-b from-neutral-900 to-neutral-950 custom-scrollbar"
        >
          {displayedEvents.map((ev, index) => {
            const isGoal = ev.tipo === "gol_pro" || ev.tipo === "gol_contra";
            const isCard = ev.tipo === "cartao_amarelo" || ev.tipo === "cartao_vermelho";
            const isInfo = ev.tipo === "info";
            
            return (
              <div 
                key={index} 
                className={`flex gap-4 p-4 rounded-xl border animate-in fade-in slide-in-from-bottom-2 ${
                  isGoal ? 'bg-emerald-900/20 border-emerald-500/30' :
                  isCard ? 'bg-yellow-900/20 border-yellow-500/30' :
                  'bg-neutral-800/50 border-neutral-700/50'
                }`}
              >
                <div className="font-mono font-bold text-neutral-400 w-12 pt-1 shrink-0">
                  {ev.minuto}&apos;
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${
                    ev.tipo === "gol_pro" ? 'text-emerald-400 text-lg' :
                    ev.tipo === "gol_contra" ? 'text-red-400 text-lg' :
                    ev.tipo === "cartao_amarelo" ? 'text-yellow-400' :
                    isInfo ? 'text-indigo-300 italic' :
                    'text-neutral-200'
                  }`}>
                    {ev.mensagem}
                  </p>
                </div>
                {isGoal && <ActivitySquare className={`w-6 h-6 ${ev.tipo === 'gol_pro' ? 'text-emerald-500' : 'text-red-500'}`} />}
              </div>
            );
          })}
          
          {!isFinished && (
            <div className="flex justify-center py-4 opacity-50">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
            </div>
          )}
        </div>

        {/* Footer - Botão de Fechar */}
        <div className="p-6 bg-neutral-950 border-t border-neutral-800 shrink-0 flex justify-end">
          <Button 
            onClick={onClose}
            disabled={!isFinished}
            className={`gap-2 transition-all ${
              isFinished 
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' 
                : 'bg-neutral-800 text-neutral-500'
            }`}
          >
            {isFinished && <CheckCircle className="w-4 h-4" />}
            {isFinished ? "Ir para o Vestiário" : "Partida em andamento..."}
          </Button>
        </div>

      </div>
    </div>
  );
}
