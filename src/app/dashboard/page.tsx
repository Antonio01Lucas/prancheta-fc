"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useClub } from "@/hooks/useClub";
import { useSquad } from "@/hooks/useSquad";
import { Jogador } from "@/types/game";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Calendar,
  Shield,
  Users,
  UserCheck,
  Trophy,
  Target,
  Flame,
} from "lucide-react";
import { supabase } from "@/services/supabaseClient";

interface MatchResult {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  scorers: string[];
  possession: number;
  shots: number;
  fouls: number;
}

export default function HomePage() {
  const router = useRouter();

  const [clubId, setClubId] = useState<number | null>(null);
  const [managerName, setManagerName] = useState<string>("");
  const [isAdvancing, setIsAdvancing] = useState<boolean>(false);
  const [currentWeek, setCurrentWeek] = useState<number>(1);
  const [titularIds, setTitularIds] = useState<number[]>([]);
  const [lastMatch, setLastMatch] = useState<MatchResult | null>(null);

  useEffect(() => {
    const storedClubId = localStorage.getItem("prancheta_club_id");
    const storedManagerName = localStorage.getItem("prancheta_manager_name");
    const storedWeek = localStorage.getItem("prancheta_current_week") || "1";
    const storedMatch = localStorage.getItem("prancheta_last_match");

    if (!storedClubId || !storedManagerName) {
      router.push("/");
      return;
    }

    setTimeout(() => {
      setClubId(Number(storedClubId));
      setManagerName(storedManagerName);
      setCurrentWeek(Number(storedWeek));

      if (storedMatch) {
        setLastMatch(JSON.parse(storedMatch));
      }
    }, 0);
  }, [router]);

  const { clubDetails, isLoadingClubDetails } = useClub(clubId ?? undefined);
  const { squad, isLoadingSquad } = useSquad(clubId ?? undefined);

  useEffect(() => {
    if (squad && squad.length > 0 && titularIds.length === 0) {
      const initialStarters = squad.slice(0, 11).map((p: Jogador) => p.id);

      setTimeout(() => {
        setTitularIds(initialStarters);
      }, 0);
    }
  }, [squad, titularIds.length]);

  const handleToggleStatus = (playerId: number) => {
    setTitularIds((prev) => {
      if (prev.includes(playerId)) {
        return prev.filter((id) => id !== playerId);
      } else {
        return [...prev, playerId];
      }
    });
  };

  /**
   * ⏳ MOTOR DO TEMPO REAL (Com Match Engine Baseado em Atributos)
   */
  const handleAdvanceWeek = async () => {
    if (isAdvancing || !squad || squad.length === 0 || !clubDetails) return;

    setIsAdvancing(true);

    try {
      // 1. Atualiza a estamina/forma física dos jogadores no Supabase
      const responses = await Promise.all(
        squad.map(async (player) => {
          const isTitular = titularIds.includes(player.id);
          const mudanca = isTitular ? -12 : 15;
          const novaForma = Math.max(
            0,
            Math.min(100, player.forma_fisica + mudanca),
          );

          const { error } = await supabase
            .from("jogadores")
            .update({ forma_fisica: novaForma })
            .eq("id", player.id);

          return { nome: player.nome, error };
        }),
      );

      const jogadoresComErro = responses.filter((r) => r.error !== null);
      if (jogadoresComErro.length > 0) {
        console.error("🚨 Erro Crítico do Supabase:", jogadoresComErro);
        alert("O banco recusou a atualização.");
        setIsAdvancing(false);
        return;
      }

      // 💡 2. MATCH ENGINE CALCULADO POR ATRIBUTOS
      const starters = squad.filter((p) => titularIds.includes(p.id));

      // SE O TREINADOR NÃO ESCALAR NINGUÉM: Derrota automática por W.O.
      if (starters.length === 0) {
        const placarWO: MatchResult = {
          homeTeam: clubDetails.nome,
          awayTeam: "Sporting Alpha V0",
          homeScore: 0,
          awayScore: 3,
          scorers: ["Adversário (15')", "Adversário (44')", "Adversário (80')"],
          possession: 0,
          shots: 0,
          fouls: 5,
        };
        localStorage.setItem("prancheta_last_match", JSON.stringify(placarWO));
        localStorage.setItem("prancheta_current_week", String(currentWeek + 1));
        window.location.reload();
        return;
      }

      // Tiramos as médias de Finalização e Desarme do grupo que entrou em campo
      const avgFinalizacao =
        starters.reduce((sum, p) => sum + p.finalizacao, 0) / starters.length;
      const avgDesarme =
        starters.reduce((sum, p) => sum + p.desarme, 0) / starters.length;

      // Atributos base equilibrados do Adversário da Rodada (Sporting Alpha V0)
      const oppAttack = 55;
      const oppDefense = 52;

      // Vantagem matemática baseada nos treinos/escalação
      const userAttackEdge = (avgFinalizacao - oppDefense) / 12;
      const oppAttackEdge = (oppAttack - avgDesarme) / 12;

      // Sorteio de golos ponderado: Força do elenco + Fator de imprevisto do futebol (Math.random)
      const homeScore = Math.max(
        0,
        Math.floor(Math.random() * 3 + userAttackEdge),
      );
      const awayScore = Math.max(
        0,
        Math.floor(Math.random() * 3 + oppAttackEdge),
      );

      const scorers: string[] = [];

      // Algoritmo de Goleadores: Ordena titulares pela maior finalização
      const artilheirosEmCampo = [...starters].sort(
        (a, b) => b.finalizacao - a.finalizacao,
      );

      // Distribui os golos do teu time dando prioridade aos teus melhores finalizadores
      for (let i = 0; i < homeScore; i++) {
        // Escolhe um entre os 3 melhores finalizadores em campo para dar realismo tático
        const poolIndex = Math.floor(
          Math.random() * Math.min(3, artilheirosEmCampo.length),
        );
        const autorGolo = artilheirosEmCampo[poolIndex]?.nome || "Atacante";
        const minuto = Math.floor(Math.random() * 90) + 1;
        scorers.push(`${autorGolo} (${minuto}')`);
      }

      // Distribui os golos do adversário
      for (let i = 0; i < awayScore; i++) {
        const minuto = Math.floor(Math.random() * 90) + 1;
        scorers.push(`Adversário (${minuto}')`);
      }

      // Ordena cronologicamente os eventos de golo
      scorers.sort((a, b) => {
        const minA = parseInt(a.match(/\((\d+)'\)/)?.[1] || "0");
        const minB = parseInt(b.match(/\((\d+)'\)/)?.[1] || "0");
        return minA - minB;
      });

      // Estatísticas secundárias indexadas à performance
      const basePossession = 50 + (avgFinalizacao - oppDefense);
      const possession = Math.max(
        25,
        Math.min(75, Math.floor(basePossession + (Math.random() * 10 - 5))),
      );
      const shots = Math.max(
        1,
        Math.floor(avgFinalizacao / 6 + Math.random() * 4),
      );
      const fouls = Math.floor(Math.random() * 9) + 6;

      const resultadoFinal: MatchResult = {
        homeTeam: clubDetails.nome,
        awayTeam: "Sporting Alpha V0",
        homeScore,
        awayScore,
        scorers,
        possession,
        shots,
        fouls,
      };

      // Salva o relatório tático completo no save local
      localStorage.setItem(
        "prancheta_last_match",
        JSON.stringify(resultadoFinal),
      );
      localStorage.setItem("prancheta_current_week", String(currentWeek + 1));

      window.location.reload();
    } catch (error) {
      console.error("Erro no fluxo do JavaScript:", error);
    } finally {
      setIsAdvancing(false);
    }
  };

  if (!clubId || isLoadingClubDetails || isLoadingSquad) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-zinc-950 text-zinc-50">
        <div className="text-center space-y-2">
          <p className="text-xl font-bold tracking-wider animate-pulse font-mono text-emerald-400">
            CONNECTING HUB...
          </p>
          <p className="text-sm text-zinc-500">
            Sincronizando contrato do treinador com o banco...
          </p>
        </div>
      </div>
    );
  }

  const totalTitulares = titularIds.length;
  const totalReservas = squad.length - totalTitulares;

  return (
    <main className="min-h-screen w-full bg-zinc-950 p-6 text-zinc-50 space-y-6 relative">
      {/* OVERLAY DE CARREGAMENTO */}
      {isAdvancing && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center transition-all">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-sm text-center space-y-4 shadow-2xl">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400 mx-auto" />
            <div className="space-y-1">
              <h3 className="font-bold text-lg tracking-tight">
                Processando Calendário
              </h3>
              <p className="text-xs text-zinc-400">
                Simulando os 90 minutos de jogo e calculando táticas...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-800 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Shield className="h-7 w-7 text-emerald-500" />
            {clubDetails?.nome || "Clube Não Encontrado"}
          </h1>
          <p className="text-sm text-zinc-400">
            Treinador Atual:{" "}
            <span className="text-emerald-400 font-semibold">
              {managerName}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs font-mono">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <span className="text-zinc-400">SEMANA:</span>
            <strong className="text-zinc-100">{currentWeek} / 38</strong>
          </div>

          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-3 py-1.5">
              SÉRIE {clubDetails?.divisao || "N/A"}
            </Badge>

            <Button
              onClick={handleAdvanceWeek}
              disabled={isAdvancing}
              className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold tracking-wide shadow-lg transition-all flex items-center gap-2 h-9"
            >
              {isAdvancing ? "Processando..." : "Avançar Semana"}
            </Button>
          </div>
        </div>
      </header>

      {/* DASHBOARDS METRICAS */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-zinc-900 border-zinc-800 text-zinc-50">
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider">
              Orçamento de Transferências
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-400">
              €{" "}
              {(clubDetails?.orcamento_transferencia ?? 0).toLocaleString(
                "pt-PT",
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800 text-zinc-50">
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider">
              Resumo do Elenco
            </CardDescription>
            <CardTitle className="text-xl font-bold flex gap-4 mt-1">
              <span className="text-emerald-400 text-sm flex items-center gap-1">
                <UserCheck className="h-4 w-4" /> {totalTitulares} Titulares
              </span>
              <span className="text-zinc-400 text-sm flex items-center gap-1">
                <Users className="h-4 w-4" /> {totalReservas} Reservas
              </span>
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800 text-zinc-50">
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider">
              Instalações do Clube
            </CardDescription>
            <CardTitle className="text-base flex gap-4 font-semibold mt-1">
              <span>
                CT:{" "}
                <strong className="text-amber-400">
                  {clubDetails?.nivel_ct ?? 1}/5
                </strong>
              </span>
              <span>
                DM:{" "}
                <strong className="text-amber-400">
                  {clubDetails?.nivel_dm ?? 1}/5
                </strong>
              </span>
            </CardTitle>
          </CardHeader>
        </Card>
      </section>

      {/* CARD DO ÚLTIMO JOGO */}
      {lastMatch && (
        <Card className="bg-zinc-900 border-zinc-800 text-zinc-50 overflow-hidden shadow-xl shadow-black/30">
          <div className="bg-zinc-800/40 border-b border-zinc-800 px-6 py-3 flex justify-between items-center">
            <div className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
              <Trophy className="h-3.5 w-3.5 text-amber-500" /> Relatório da
              Rodada Anterior
            </div>
            <Badge
              variant="outline"
              className="text-[10px] font-mono border-zinc-700 bg-zinc-900 text-zinc-400"
            >
              CONCLUÍDO
            </Badge>
          </div>
          <CardContent className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-4 border-r border-zinc-800/60 pr-0 md:pr-6">
              <div className="flex justify-between items-center bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/40">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-black text-emerald-400 text-xs font-mono">
                    C1
                  </div>
                  <span className="font-extrabold tracking-tight text-sm md:text-base">
                    {lastMatch.homeTeam}
                  </span>
                </div>
                <span className="text-2xl md:text-3xl font-black font-mono text-emerald-400 bg-zinc-900 px-3 py-1 rounded-lg tracking-tighter border border-zinc-800">
                  {lastMatch.homeScore}
                </span>
              </div>

              <div className="flex justify-between items-center bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/40">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-black text-zinc-400 text-xs font-mono">
                    C2
                  </div>
                  <span className="font-bold tracking-tight text-sm md:text-base text-zinc-300">
                    {lastMatch.awayTeam}
                  </span>
                </div>
                <span className="text-2xl md:text-3xl font-black font-mono text-zinc-400 bg-zinc-900 px-3 py-1 rounded-lg tracking-tighter border border-zinc-800">
                  {lastMatch.awayScore}
                </span>
              </div>

              <div className="text-[11px] text-zinc-400 font-medium flex flex-wrap gap-x-4 gap-y-1 bg-zinc-950/20 p-2 rounded-lg border border-zinc-800/20">
                <span className="text-zinc-500 font-bold uppercase tracking-wider font-mono">
                  Golos:
                </span>
                {lastMatch.scorers.length === 0 ? (
                  <span className="text-zinc-500 italic">
                    Sem golos marcados nesta partida.
                  </span>
                ) : (
                  lastMatch.scorers.map((scorer, idx) => (
                    <span key={idx} className="flex items-center gap-1">
                      ⚽ {scorer}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-1">
                <Target className="h-3.5 w-3.5" /> Estatísticas Técnicas
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono font-semibold text-zinc-400">
                  <span>Posse de Bola</span>
                  <span className="text-emerald-400">
                    {lastMatch.possession}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                  <div
                    className="h-full bg-emerald-500 transition-all rounded-full"
                    style={{ width: `${lastMatch.possession}%` }}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center border-b border-zinc-800/60 pb-1.5 text-xs">
                <span className="text-zinc-400 font-medium">
                  Finalizações Totais
                </span>
                <span className="font-mono font-bold text-zinc-200">
                  {lastMatch.shots}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-medium">
                  Faltas Cometidas
                </span>
                <span className="font-mono font-bold text-zinc-200 flex items-center gap-1">
                  <Flame className="h-3 w-3 text-amber-500" /> {lastMatch.fouls}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* PAINEL DE ESCALAÇÃO */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            Painel de Escalação e Tática
          </h2>
          <p className="text-xs text-zinc-400">
            Alterne o status dos atletas para definir quem inicia a partida da
            rodada.
          </p>
        </div>

        {squad.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-zinc-800 rounded-lg text-zinc-500 text-sm">
            Nenhum jogador cadastrado neste clube.
          </div>
        ) : (
          <Table>
            <TableHeader className="border-zinc-800 hover:bg-transparent">
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-300">Status</TableHead>
                <TableHead className="text-zinc-300">Nome</TableHead>
                <TableHead className="text-zinc-300 text-center">
                  Posição
                </TableHead>
                <TableHead className="text-zinc-300 text-center">
                  Idade
                </TableHead>
                <TableHead className="text-zinc-300 text-center">
                  Fin.
                </TableHead>
                <TableHead className="text-zinc-300 text-center">
                  Desarme
                </TableHead>
                <TableHead className="text-zinc-300 text-center">
                  Stamina
                </TableHead>
                <TableHead className="text-zinc-300 text-center">
                  Forma Física
                </TableHead>
                <TableHead className="text-zinc-300 text-right">Ação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {squad.map((player: Jogador) => {
                const isTitular = titularIds.includes(player.id);

                return (
                  <TableRow
                    key={player.id}
                    className={`border-zinc-800 transition-colors ${
                      isTitular
                        ? "bg-emerald-500/5 hover:bg-emerald-500/10"
                        : "hover:bg-zinc-800/40"
                    }`}
                  >
                    <TableCell>
                      {isTitular ? (
                        <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold font-mono">
                          TITULAR
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-zinc-500 border-zinc-800 font-medium font-mono"
                        >
                          RESERVA
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell className="font-bold">{player.nome}</TableCell>

                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className="border-zinc-700 bg-zinc-800 text-zinc-300 font-mono text-xs"
                      >
                        {player.posicao}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-center text-zinc-400">
                      {player.idade}
                    </TableCell>
                    <TableCell className="text-center font-mono text-zinc-300">
                      {player.finalizacao}
                    </TableCell>
                    <TableCell className="text-center font-mono text-zinc-300">
                      {player.desarme}
                    </TableCell>
                    <TableCell className="text-center font-mono text-zinc-300">
                      {player.stamina}
                    </TableCell>

                    <TableCell className="text-center">
                      <span
                        className={`font-mono font-semibold ${player.forma_fisica < 80 ? "text-red-400" : "text-emerald-400"}`}
                      >
                        {player.forma_fisica}%
                      </span>
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant={isTitular ? "destructive" : "outline"}
                        className={`h-7 px-3 text-xs font-semibold rounded-md transition-all ${
                          !isTitular
                            ? "border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                            : ""
                        }`}
                        onClick={() => handleToggleStatus(player.id)}
                      >
                        {isTitular ? "Poupar" : "Escalar"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </section>
    </main>
  );
}
