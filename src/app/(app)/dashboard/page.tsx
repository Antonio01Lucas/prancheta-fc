"use client";

import { useState, useEffect } from "react";
import { useClube } from "@/hooks/useClube";
import { useGameState } from "@/hooks/useGameState";
import { supabase } from "@/lib/supabase";
import { matchEngine, MatchSimulationResult } from "@/engines/matchEngine";
import { partidaService } from "@/services/partidaService";
import { jogadorService } from "@/services/jogadorService";
import { MatchSimulatorModal } from "@/components/match/MatchSimulatorModal";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Wallet, ShieldCheck, ActivitySquare, AlertTriangle, Hammer, Stethoscope, Calendar } from "lucide-react";

export default function DashboardPage() {
  const { data: clube, isLoading: isLoadingClube, isError: isErrorClube } = useClube();
  const { gameState, isLoading: isLoadingGame, isError: isErrorGame } = useGameState();

  // Match Engine State
  const [isSimulating, setIsSimulating] = useState(false);
  const [matchResult, setMatchResult] = useState<MatchSimulationResult | null>(null);

  // Next Match State
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [nextMatch, setNextMatch] = useState<any>(null);

  // Fetch next match
  useEffect(() => {
    async function fetchNextMatch() {
      if (!clube) return;
      
      const { data } = await supabase
        .from('calendario')
        .select(`
          *,
          mandante:clubes!calendario_clube_mandante_id_fkey ( id, nome, reputacao ),
          visitante:clubes!calendario_clube_visitante_id_fkey ( id, nome, reputacao )
        `)
        .or(`clube_mandante_id.eq.${clube.id},clube_visitante_id.eq.${clube.id}`)
        .eq('jogada', false)
        .order('data_partida', { ascending: true })
        .limit(1)
        .single();

      if (data) {
        setNextMatch(data);
      }
    }
    fetchNextMatch();
  }, [clube, matchResult]); // Refetch when match ends

  if (isLoadingClube || isLoadingGame) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-neutral-400 animate-pulse">Carregando dados do clube...</p>
      </div>
    );
  }

  if (isErrorClube || !clube || isErrorGame || !gameState) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-red-400">Erro ao carregar os dados do clube.</p>
      </div>
    );
  }

  // Cálculos de finanças
  const folhaUsadaPercent = (clube.folha_salarial_atual / clube.folha_salarial_maxima) * 100;
  const folhaProgressColor = folhaUsadaPercent > 90 ? "bg-red-500" : folhaUsadaPercent > 75 ? "bg-yellow-500" : "bg-emerald-500";

  // Formatação de Data
  const formattedDate = new Date(gameState.data_atual).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const handleStartMatch = async () => {
    if (!nextMatch) {
      alert("Não há jogos agendados.");
      return;
    }

    try {
      setIsSimulating(true);
      
      const { data: jogadores } = await supabase
        .from('jogadores')
        .select('*')
        .eq('clube_id', clube.id)
        .eq('is_titular', true);

      if (!jogadores || jogadores.length === 0) {
        alert("Você precisa escalar o time antes de jogar!");
        setIsSimulating(false);
        return;
      }

      // Identificar o adversário
      const isMandante = nextMatch.clube_mandante_id === clube.id;
      const adversario = isMandante ? nextMatch.visitante : nextMatch.mandante;

      // Buscar nível do auxiliar
      const { data: staffData } = await supabase
        .from('membros_staff')
        .select('nivel')
        .eq('clube_id', clube.id)
        .eq('cargo', 'auxiliar')
        .single();
        
      const auxiliarLevel = staffData?.nivel || 0;

      const resultado = matchEngine.simulateMatch(
        clube,
        isMandante,
        gameState.data_atual, 
        jogadores, 
        adversario.nome, 
        adversario.reputacao,
        auxiliarLevel
      );
      
      setMatchResult(resultado);
    } catch (error) {
      console.error(error);
      setIsSimulating(false);
    }
  };

  const handleCloseMatch = async () => {
    if (!matchResult || !nextMatch) return;
    
    try {
      // 1. Salvar os logs detalhados na tabela `partidas`
      await partidaService.salvarPartida(matchResult.partida);
      await jogadorService.salvarFadigaPartida(matchResult.jogadoresPosPartida);
      
      // 1.5. Salvar Bilheteria no Clube
      if (matchResult.bilheteria && matchResult.bilheteria.rendaTotal > 0) {
        const { supabase } = await import("@/lib/supabase");
        // Precisamos atualizar localmente e no supabase
        // Aqui fazemos direto no Supabase, e o refreshClube resolve o cache
        await supabase.rpc('adicionar_saldo', { 
          clube_id: clube.id, 
          valor: matchResult.bilheteria.rendaTotal 
        });
      }

      // 2. Atualizar o calendário e classificação usando o campeonatoService
      const { campeonatoService } = await import("@/services/campeonatoService");
      
      const isMandante = nextMatch.clube_mandante_id === clube.id;
      const golsMandante = isMandante ? matchResult.partida.gols_pro : matchResult.partida.gols_contra;
      const golsVisitante = isMandante ? matchResult.partida.gols_contra : matchResult.partida.gols_pro;

      await campeonatoService.atualizarResultadoPartida(
        nextMatch.id,
        golsMandante,
        golsVisitante,
        nextMatch.campeonato_id,
        nextMatch.clube_mandante_id,
        nextMatch.clube_visitante_id
      );
      
      setMatchResult(null);
      setIsSimulating(false);
    } catch (error) {
      console.error(error);
      alert("Erro ao salvar resultado da partida.");
    }
  };

  // Lógica do Botão
  let isMatchToday = false;
  let opponentName = "";
  if (nextMatch && gameState) {
    const matchDateStr = nextMatch.data_partida.split('T')[0];
    isMatchToday = matchDateStr <= gameState.data_atual;
    opponentName = nextMatch.clube_mandante_id === clube.id ? nextMatch.visitante.nome : nextMatch.mandante.nome;
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* Dynamic Header */}
      <div 
        className="h-32 p-6 flex items-end justify-between relative overflow-hidden shrink-0 border-b border-neutral-800"
        style={{ backgroundColor: clube.cor_primaria }}
      >
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent z-0" />
        <div className="relative z-10 flex w-full justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-md">
              {clube.nome}
            </h1>
            <p className="text-neutral-200 font-medium drop-shadow-sm flex items-center gap-2">
              <span>Divisão: {clube.divisao}</span>
              <span className="opacity-50">•</span>
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {formattedDate}</span>
            </p>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            {nextMatch && !isMatchToday && (
              <span className="text-sm font-medium bg-black/50 px-3 py-1 rounded-full text-white backdrop-blur-md border border-white/10">
                Próximo jogo: {new Date(nextMatch.data_partida).toLocaleDateString('pt-BR')} vs {opponentName}
              </span>
            )}
            <Button 
              onClick={handleStartMatch}
              disabled={isSimulating || (!isMatchToday && !!nextMatch)}
              className={`font-bold px-8 shadow-xl ${isMatchToday ? 'bg-white text-black hover:bg-neutral-200' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-800'}`}
            >
              {isSimulating ? "Simulando..." : (isMatchToday ? `Jogar vs ${opponentName} ⚽` : "Aguardando data do jogo...")}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6 space-y-6 flex-1 min-h-0 overflow-y-auto">
        
        {/* Aviso de Crise Financeira */}
        {clube.em_recuperacao_judicial && (
          <div className="bg-red-950/50 border border-red-900 text-red-400 p-4 rounded-md flex items-center gap-3">
            <AlertTriangle className="w-5 h-5" />
            <div>
              <p className="font-bold">O clube encontra-se em Recuperação Judicial!</p>
              <p className="text-sm opacity-80">Orçamentos congelados e diretoria sob intervenção.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Finanças */}
          <Card className="bg-neutral-900 border-neutral-800 text-neutral-200 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-bold">Finanças</CardTitle>
              <Wallet className="w-5 h-5 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mt-2">
                <div>
                  <p className="text-sm text-neutral-400">Orçamento de Transferência</p>
                  <p className="text-2xl font-semibold text-emerald-400">
                    € {clube.orcamento_transferencia.toLocaleString("pt-BR")}
                  </p>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-400">Folha Salarial</span>
                    <span className="font-medium">{folhaUsadaPercent.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-neutral-800 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${folhaProgressColor}`} 
                      style={{ width: `${Math.min(folhaUsadaPercent, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">
                    € {clube.folha_salarial_atual.toLocaleString("pt-BR")} / € {clube.folha_salarial_maxima.toLocaleString("pt-BR")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Infraestrutura */}
          <Card className="bg-neutral-900 border-neutral-800 text-neutral-200 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-bold">Infraestrutura</CardTitle>
              <ActivitySquare className="w-5 h-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mt-2">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-neutral-950 rounded-md border border-neutral-800">
                    <Hammer className="w-6 h-6 text-neutral-400" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-400">Centro de Treinamento</p>
                    <p className="font-semibold text-lg">Nível {clube.nivel_ct} / 5</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-neutral-950 rounded-md border border-neutral-800">
                    <Stethoscope className="w-6 h-6 text-neutral-400" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-400">Departamento Médico</p>
                    <p className="font-semibold text-lg">Nível {clube.nivel_dm} / 5</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Status / Identidade */}
          <Card className="bg-neutral-900 border-neutral-800 text-neutral-200 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-bold">Identidade</CardTitle>
              <ShieldCheck className="w-5 h-5 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mt-2">
                <div>
                  <p className="text-sm text-neutral-400 mb-1">Cores do Clube</p>
                  <div className="flex gap-2">
                    <div 
                      className="w-10 h-10 rounded-md border border-neutral-700 shadow-sm"
                      style={{ backgroundColor: clube.cor_primaria }}
                      title="Cor Primária"
                    />
                    <div 
                      className="w-10 h-10 rounded-md border border-neutral-700 shadow-sm"
                      style={{ backgroundColor: clube.cor_secundaria }}
                      title="Cor Secundária"
                    />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-neutral-400">Reputação Global</p>
                  <div className="flex items-end gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-white">{clube.reputacao}</span>
                    <span className="text-sm text-neutral-500 pb-1">/ 100</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
      
      {matchResult && (
        <MatchSimulatorModal 
          simulationData={matchResult} 
          onClose={handleCloseMatch} 
        />
      )}
    </div>
  );
}
