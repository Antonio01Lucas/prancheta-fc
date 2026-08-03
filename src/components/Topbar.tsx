"use client";

import { useState } from "react";
import { useGameState } from "@/hooks/useGameState";
import { Calendar, ChevronRight, Loader2, AlertTriangle, X } from "lucide-react";
import { Button } from "./ui/button";

export function Topbar() {
  const { gameState, isLoading, advanceTime, isAdvancing } = useGameState();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [selectedDias, setSelectedDias] = useState<number>(1);

  const handleAdvanceClick = (dias: number) => {
    const skip = typeof window !== "undefined" && localStorage.getItem("prancheta_hide_advance_confirm") === "true";
    setSelectedDias(dias);
    
    if (skip) {
      advanceTime(dias);
    } else {
      setIsModalOpen(true);
    }
  };

  const handleConfirmAdvance = () => {
    if (dontShowAgain && typeof window !== "undefined") {
      localStorage.setItem("prancheta_hide_advance_confirm", "true");
    }
    setIsModalOpen(false);
    advanceTime(selectedDias);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setDontShowAgain(false); // reset state if canceled
  };

  // Formata a data (ex: "1 de julho de 2024")
  const formattedDate = gameState?.data_atual 
    ? new Date(gameState.data_atual).toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC' // Importante para não dar erro de fuso horário em datas YYYY-MM-DD
      }) 
    : "Carregando...";

  return (
    <>
      <header className="h-16 bg-neutral-950 border-b border-neutral-800 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-3 text-neutral-300">
          <Calendar className="w-5 h-5 text-emerald-500" />
          <span className="font-medium text-sm md:text-base capitalize">
            {isLoading ? "Buscando data..." : formattedDate}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            onClick={() => handleAdvanceClick(1)}
            disabled={isAdvancing || isLoading}
            variant="outline"
            className="border-neutral-700 text-neutral-300 hover:text-white hover:bg-neutral-800 transition-all cursor-pointer"
          >
            {isAdvancing ? "..." : "+1 Dia"}
          </Button>
          <Button 
            onClick={() => handleAdvanceClick(7)}
            disabled={isAdvancing || isLoading}
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 transition-all cursor-pointer"
          >
            {isAdvancing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Avançando...
              </>
            ) : (
              <>
                +1 Semana
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </header>

      {/* Confirmation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2 text-emerald-500">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-lg font-bold text-white">Avançar o tempo?</h3>
              </div>
              <button onClick={handleCancel} className="text-neutral-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-neutral-300 mb-6 text-sm leading-relaxed">
              Tem certeza que deseja avançar o dia? O tempo no futebol não volta atrás. Ações não salvas ou escalações pendentes podem não ter efeito.
            </p>

            <div className="flex items-center gap-3 mb-8">
              <input 
                type="checkbox" 
                id="dontShowAgain"
                className="w-4 h-4 rounded border-neutral-700 bg-neutral-950 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-neutral-900 cursor-pointer accent-emerald-500"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
              />
              <label htmlFor="dontShowAgain" className="text-sm text-neutral-400 cursor-pointer select-none hover:text-neutral-200 transition-colors">
                Não mostrar essa mensagem novamente
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <button 
                onClick={handleCancel} 
                className="px-4 py-2 rounded-md text-sm font-medium text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
              >
                Cancelar
              </button>
              <Button onClick={handleConfirmAdvance} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Sim, avançar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
