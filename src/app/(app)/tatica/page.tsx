"use client";

import { useState } from "react";
import { useJogadoresByClube } from "@/hooks/useJogadores";
import { plotPlayersOnPitch, PlottedPlayer } from "@/lib/tacticsUtils";
import { Pitch } from "@/components/tatica/Pitch";
import { DraggableReserve } from "@/components/tatica/DraggableReserve";
import { Loader2, Save } from "lucide-react";
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import { Jogador } from "@/types/game";
import { Button } from "@/components/ui/button";
import { jogadorService } from "@/services/jogadorService";
import { supabase } from "@/lib/supabase";
import { useClube } from "@/hooks/useClube";

export default function TaticaPage() {
  const { data: clube } = useClube();
  const { data: jogadores, isLoading, isError } = useJogadoresByClube(clube?.id || 0);
  const [titulares, setTitulares] = useState<Jogador[]>([]);
  const [reservas, setReservas] = useState<Jogador[]>([]);
  const [isSynced, setIsSynced] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Tática
  const [mentalidade, setMentalidade] = useState("equilibrada");
  const [estiloJogo, setEstiloJogo] = useState("padrao");
  const [intensidade, setIntensidade] = useState("normal");

  // Sincroniza o estado local durante a renderização (padrão oficial do React para evitar useEffect cascata)
  if (jogadores && !isSynced) {
    const initialTitulares = jogadores.filter(j => j.is_titular);
    const initialReservas = jogadores.filter(j => !j.is_titular);
    
    // Fallback: se por acaso o banco não estiver atualizado com is_titular, usa os 11 primeiros
    if (initialTitulares.length === 0) {
      setTitulares(jogadores.slice(0, 11));
      setReservas(jogadores.slice(11));
    } else {
      setTitulares(initialTitulares);
      setReservas(initialReservas);
    }
    
    if (clube) {
      setMentalidade(clube.mentalidade || "equilibrada");
      setEstiloJogo(clube.estilo_jogo || "padrao");
      setIntensidade(clube.intensidade || "normal");
    }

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
    const { active, over, delta } = event;
    
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    // 1. Troca de jogador entre banco e titular (quando solta um reserva em cima de um jogador de linha)
    if (activeData?.type === 'reserve' && overData?.type === 'pitch') {
      const reservaPlayer = activeData.player as Jogador;
      const titularPlayer = overData.player as Jogador;

      setTitulares(prev => prev.map(t => t.id === titularPlayer.id ? reservaPlayer : t));
      setReservas(prev => prev.map(r => r.id === reservaPlayer.id ? titularPlayer : r));
      setHasUnsavedChanges(true);
    }
    
    // 2. Movimento Livre pelo Campo (quando arrasta um titular e solta no gramado)
    if (activeData?.type === 'pitch' && overData?.type === 'pitch-board') {
      const player = activeData.player as PlottedPlayer;
      
      // event.over.rect dá as dimensões exatas do gramado em pixels
      const pitchRect = over.rect;
      
      // Transforma o arraste em pixels para porcentagem do campo
      const dxPercent = (delta.x / pitchRect.width) * 100;
      const dyPercent = (delta.y / pitchRect.height) * 100;
      
      const newX = Math.min(Math.max(player.x + dxPercent, 0), 100);
      const newY = Math.min(Math.max(player.y + dyPercent, 0), 100);

      setTitulares(prev => prev.map(t => {
        if (t.id === player.id) {
          return {
            ...t,
            posicao_x: Number(newX.toFixed(2)),
            posicao_y: Number(newY.toFixed(2))
          };
        }
        return t;
      }));
      setHasUnsavedChanges(true);
    }
  };

    const handleSaveTactic = async () => {
    try {
      setIsSaving(true);
      const titularesData = titulares.map(t => ({
        id: t.id,
        posicao_x: t.posicao_x,
        posicao_y: t.posicao_y
      }));
      const reservasIds = reservas.map(r => r.id);
      
      await jogadorService.salvarEscalacao(titularesData, reservasIds);
      
      if (clube) {
        await supabase
          .from('clubes')
          .update({
            mentalidade,
            estilo_jogo: estiloJogo,
            intensidade
          })
          .eq('id', clube.id);
      }

      setHasUnsavedChanges(false);
    } catch (error) {
      console.error("Erro ao salvar tática:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="p-6 h-full flex flex-col lg:flex-row gap-8 overflow-y-auto">
        
        {/* Lateral Esquerda - A Prancheta */}
        <div className="flex-1 flex flex-col items-center">
          <div className="w-full max-w-md text-left mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">Prancheta Tática</h1>
              <p className="text-neutral-400 text-sm mt-1">
                Arraste jogadores do banco para o campo para substituir.
              </p>
            </div>
            
            <Button 
              onClick={handleSaveTactic}
              disabled={!hasUnsavedChanges || isSaving}
              className={`transition-all ${hasUnsavedChanges ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-neutral-800 text-neutral-500'}`}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Salvar
            </Button>
          </div>
          
          <Pitch players={plottedPlayers} />
        </div>

        {/* Lateral Direita - Reservas e Instruções */}
        <div className="w-full lg:w-80 flex flex-col gap-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-4 border-b border-neutral-800 pb-3">Banco de Reservas</h2>
            
            <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-2 custom-scrollbar">
              {reservas.length === 0 && (
                <p className="text-neutral-500 text-sm italic">Nenhum jogador no banco.</p>
              )}
              
              {reservas.map(reserva => (
                <DraggableReserve key={reserva.id} reserva={reserva} />
              ))}
            </div>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-4 border-b border-neutral-800 pb-3">Instruções de Equipe</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs text-neutral-400 font-bold uppercase tracking-wider mb-1 block">Mentalidade</label>
                <select 
                  className="w-full bg-neutral-950 border border-neutral-800 rounded text-sm text-neutral-200 p-2 focus:ring-1 focus:ring-emerald-500 outline-none"
                  value={mentalidade}
                  onChange={e => { setMentalidade(e.target.value); setHasUnsavedChanges(true); }}
                >
                  <option value="ofensiva">Ofensiva (Bônus Ataque)</option>
                  <option value="equilibrada">Equilibrada</option>
                  <option value="defensiva">Defensiva (Bônus Defesa)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-neutral-400 font-bold uppercase tracking-wider mb-1 block">Estilo de Jogo</label>
                <select 
                  className="w-full bg-neutral-950 border border-neutral-800 rounded text-sm text-neutral-200 p-2 focus:ring-1 focus:ring-emerald-500 outline-none"
                  value={estiloJogo}
                  onChange={e => { setEstiloJogo(e.target.value); setHasUnsavedChanges(true); }}
                >
                  <option value="posse">Posse de Bola (Valoriza Criação)</option>
                  <option value="contra_ataque">Contra-Ataque (Valoriza Stamina)</option>
                  <option value="padrao">Padrão</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-neutral-400 font-bold uppercase tracking-wider mb-1 block">Intensidade (Gegenpressing)</label>
                <select 
                  className="w-full bg-neutral-950 border border-neutral-800 rounded text-sm text-neutral-200 p-2 focus:ring-1 focus:ring-emerald-500 outline-none"
                  value={intensidade}
                  onChange={e => { setIntensidade(e.target.value); setHasUnsavedChanges(true); }}
                >
                  <option value="alta">Alta (+10% Força / -50% Fôlego)</option>
                  <option value="normal">Normal</option>
                  <option value="baixa">Baixa (-10% Força / Poupando Fôlego)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

      </div>
    </DndContext>
  );
}
