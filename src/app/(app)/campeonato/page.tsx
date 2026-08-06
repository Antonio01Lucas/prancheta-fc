"use client";

import { useEffect, useState } from "react";
import { campeonatoService } from "@/services/campeonatoService";
import { useClube } from "@/hooks/useClube";
import { useGameState } from "@/hooks/useGameState";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Calendar as CalendarIcon, Clock, ArrowRightCircle } from "lucide-react";
import { seasonService } from "@/services/seasonService";
import { toast } from "sonner";

export default function CampeonatoPage() {
  const { data: clube, isLoading: isLoadingClube } = useClube();
  const { isLoading: isLoadingGame } = useGameState();
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [classificacao, setClassificacao] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [calendario, setCalendario] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFimTemporada, setIsFimTemporada] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        // Pega a tabela
        const tableData = await campeonatoService.getClassificacao();
        setClassificacao(tableData);

        // Se houver uma tabela, pega o ID do campeonato dela pra buscar o calendário
        if (tableData && tableData.length > 0) {
          const campId = tableData[0].campeonato_id;
          
          // Verificar se temporada acabou
          const fim = await seasonService.verificarFimTemporada(campId);
          setIsFimTemporada(fim);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    // Buscar a rodada atual do clube do jogador
    async function fetchRodada() {
      if (!clube) return;
      try {
        // Encontrar a próxima partida não jogada do clube
        const { supabase } = await import("@/lib/supabase");
        const { data } = await supabase
          .from('calendario')
          .select('rodada, campeonato_id')
          .or(`clube_mandante_id.eq.${clube.id},clube_visitante_id.eq.${clube.id}`)
          .eq('jogada', false)
          .order('rodada', { ascending: true })
          .limit(1)
          .single();

        if (data) {
          const calData = await campeonatoService.getCalendarioRodada(data.rodada);
          setCalendario(calData);
        }
      } catch (error) {
        console.error("Erro ao carregar rodada", error);
      }
    }
    fetchRodada();
  }, [clube]);

  const handleResetSeason = async () => {
    if (!classificacao || classificacao.length === 0 || !clube) return;

    if (!window.confirm("Isso irá apagar todo o calendário e resultados atuais para gerar a próxima temporada. Deseja continuar?")) return;

    const toastId = toast.loading("Realizando Virada de Temporada...");
    setIsResetting(true);
    try {
      const campId = classificacao[0].campeonato_id;
      await seasonService.viradaTemporada(campId, clube.id);
      toast.success("Temporada concluída com sucesso! Bem-vindo ao novo ano.", { id: toastId });
      // Recarregar a página para buscar os novos dados
      window.location.reload();
    } catch (e) {
      console.error(e);
      toast.error("Erro ao resetar temporada.", { id: toastId });
      setIsResetting(false);
    }
  };


  if (isLoading || isLoadingClube || isLoadingGame) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-neutral-400 animate-pulse">Carregando dados da Liga...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* Header Dinâmico */}
      <div className="h-32 p-6 flex items-end justify-between relative overflow-hidden shrink-0 border-b border-neutral-800 bg-neutral-900">
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent z-0" />
        <div className="relative z-10 flex w-full justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-md flex items-center gap-3">
              <Trophy className="w-8 h-8 text-yellow-500" />
              Brasileirão Série A
            </h1>
            <p className="text-neutral-300 font-medium drop-shadow-sm mt-1">
              {classificacao.length > 0 ? `Temporada ${classificacao[0].campeonato.temporada}` : "Carregando Temporada..."}
            </p>
          </div>
          
          {isFimTemporada && (
            <Button 
              onClick={handleResetSeason}
              disabled={isResetting}
              className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold shadow-[0_0_20px_rgba(234,179,8,0.4)] transition-all animate-pulse"
            >
              <ArrowRightCircle className="w-5 h-5 mr-2" />
              {isResetting ? "Avançando Tempo..." : "Avançar para Próxima Temporada"}
            </Button>
          )}
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="p-6 overflow-y-auto flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Tabela de Classificação */}
        <Card className="lg:col-span-2 bg-neutral-900 border-neutral-800 text-neutral-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Classificação</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-neutral-800 hover:bg-transparent">
                  <TableHead className="w-12 text-center">Pos</TableHead>
                  <TableHead>Clube</TableHead>
                  <TableHead className="text-center">PTS</TableHead>
                  <TableHead className="text-center">J</TableHead>
                  <TableHead className="text-center">V</TableHead>
                  <TableHead className="text-center">E</TableHead>
                  <TableHead className="text-center">D</TableHead>
                  <TableHead className="text-center">GP</TableHead>
                  <TableHead className="text-center">GC</TableHead>
                  <TableHead className="text-center">SG</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classificacao.map((item, index) => {
                  const isPlayer = item.clube_id === clube?.id;
                  const isZ4 = index >= 16;
                  return (
                    <TableRow 
                      key={item.id} 
                      className={`border-neutral-800 ${isPlayer ? 'bg-emerald-900/30 font-bold' : isZ4 ? 'bg-red-950/20 hover:bg-red-900/30' : 'hover:bg-neutral-800/50'}`}
                    >
                      <TableCell className={`text-center font-bold ${index === 0 ? 'text-yellow-400' : isZ4 ? 'text-red-400' : 'text-neutral-400'}`}>{index + 1}º</TableCell>
                      <TableCell className="font-semibold flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full border border-neutral-700" 
                          style={{ backgroundColor: item.clube.cor_primaria }} 
                        />
                        {item.clube.nome}
                      </TableCell>
                      <TableCell className="text-center font-bold text-white">{item.pontos}</TableCell>
                      <TableCell className="text-center text-neutral-400">{item.jogos}</TableCell>
                      <TableCell className="text-center">{item.vitorias}</TableCell>
                      <TableCell className="text-center">{item.empates}</TableCell>
                      <TableCell className="text-center">{item.derrotas}</TableCell>
                      <TableCell className="text-center">{item.gols_pro}</TableCell>
                      <TableCell className="text-center">{item.gols_contra}</TableCell>
                      <TableCell className="text-center">{item.saldo_gols}</TableCell>
                    </TableRow>
                  );
                })}
                {classificacao.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-neutral-500">
                      Nenhuma tabela encontrada.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Próxima Rodada */}
        <Card className="bg-neutral-900 border-neutral-800 text-neutral-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-indigo-400" />
              Rodada Atual
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {calendario.length === 0 ? (
              <p className="text-sm text-neutral-500 text-center py-4">Nenhum jogo na rodada.</p>
            ) : (
              calendario.map(partida => {
                const date = new Date(partida.data_partida);
                const dia = date.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
                const hora = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                
                const isPlayer = partida.clube_mandante_id === clube?.id || partida.clube_visitante_id === clube?.id;

                return (
                  <div 
                    key={partida.id} 
                    className={`p-3 rounded-lg border ${isPlayer ? 'border-emerald-500/50 bg-emerald-900/10' : 'border-neutral-800 bg-neutral-950'} flex flex-col gap-2`}
                  >
                    <div className="flex items-center justify-between text-xs text-neutral-400 font-medium">
                      <span>{dia.toUpperCase()}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {hora}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      {/* Mandante */}
                      <div className="flex items-center gap-2 flex-1 justify-end">
                        <span className="font-semibold truncate">{partida.mandante.nome}</span>
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: partida.mandante.cor_primaria }} />
                      </div>
                      
                      {/* Placar / VS */}
                      <div className="px-4 font-bold text-center w-16">
                        {partida.jogada ? (
                          <span className="text-white">{partida.gols_mandante} x {partida.gols_visitante}</span>
                        ) : (
                          <span className="text-neutral-600">vs</span>
                        )}
                      </div>

                      {/* Visitante */}
                      <div className="flex items-center gap-2 flex-1 justify-start">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: partida.visitante.cor_primaria }} />
                        <span className="font-semibold truncate">{partida.visitante.nome}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
