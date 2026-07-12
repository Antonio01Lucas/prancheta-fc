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
  Trophy,
  Target,
  Flame,
  Activity,
} from "lucide-react";
import { supabase } from "@/services/supabaseClient";

interface MatchResult {
  week: number; // 💡 Identifica a rodada em que o jogo aconteceu
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  scorers: string[];
  possession: number;
  shots: number;
  fouls: number;
  revenue: number;
}

export default function HomePage() {
  const router = useRouter();

  const [clubId, setClubId] = useState<number | null>(null);
  const [managerName, setManagerName] = useState<string>("");
  const [isAdvancing, setIsAdvancing] = useState<boolean>(false);
  const [currentWeek, setCurrentWeek] = useState<number>(1);
  const [titularIds, setTitularIds] = useState<number[]>([]);
  const [lastMatch, setLastMatch] = useState<MatchResult | null>(null);

  // 💡 ESTADO DO HISTÓRICO: Guarda a lista de todas as partidas da temporada
  const [matchHistory, setMatchHistory] = useState<MatchResult[]>([]);

  useEffect(() => {
    const storedClubId = localStorage.getItem("prancheta_club_id");
    const storedManagerName = localStorage.getItem("prancheta_manager_name");
    const storedWeek = localStorage.getItem("prancheta_current_week") || "1";
    const storedMatch = localStorage.getItem("prancheta_last_match");
    // 💡 Recupera a lista completa de jogos gravados
    const storedHistory = localStorage.getItem("prancheta_match_history");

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
      if (storedHistory) {
        setMatchHistory(JSON.parse(storedHistory));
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

  const handleAdvanceWeek = async () => {
    if (isAdvancing || !squad || squad.length === 0 || !clubDetails || !clubId)
      return;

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
        console.error("🚨 Erro Crítico no Elenco:", jogadoresComErro);
        alert("O banco recusou a atualização dos atletas.");
        setIsAdvancing(false);
        return;
      }

      // 2. Executa o Match Engine (Cálculo de Placar)
      const starters = squad.filter((p) => titularIds.includes(p.id));

      if (starters.length === 0) {
        setIsAdvancing(false);
        alert("Escale pelo menos um jogador para disputar a partida!");
        return;
      }

      const avgFinalizacao =
        starters.reduce((sum, p) => sum + p.finalizacao, 0) / starters.length;
      const avgDesarme =
        starters.reduce((sum, p) => sum + p.desarme, 0) / starters.length;

      const oppAttack = 55;
      const oppDefense = 52;

      const userAttackEdge = (avgFinalizacao - oppDefense) / 12;
      const oppAttackEdge = (oppAttack - avgDesarme) / 12;

      const homeScore = Math.max(
        0,
        Math.floor(Math.random() * 3 + userAttackEdge),
      );
      const awayScore = Math.max(
        0,
        Math.floor(Math.random() * 3 + oppAttackEdge),
      );

      const scorers: string[] = [];
      const artilheirosEmCampo = [...starters].sort(
        (a, b) => b.finalizacao - a.finalizacao,
      );

      for (let i = 0; i < homeScore; i++) {
        const poolIndex = Math.floor(
          Math.random() * Math.min(3, artilheirosEmCampo.length),
        );
        const autorGolo = artilheirosEmCampo[poolIndex]?.nome || "Atacante";
        const minuto = Math.floor(Math.random() * 90) + 1;
        scorers.push(`${autorGolo} (${minuto}')`);
      }

      for (let i = 0; i < awayScore; i++) {
        const minuto = Math.floor(Math.random() * 90) + 1;
        scorers.push(`Adversário (${minuto}')`);
      }

      scorers.sort((a, b) => {
        const minA = parseInt(a.match(/\((\d+)'\)/)?.[1] || "0");
        const minB = parseInt(b.match(/\((\d+)'\)/)?.[1] || "0");
        return minA - minB;
      });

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

      // 3. Sistema Financeiro
      let receitaBilheteria = 100000;
      if (homeScore > awayScore) {
        receitaBilheteria = 500000;
      } else if (homeScore === awayScore) {
        receitaBilheteria = 200000;
      }

      const orcamentoAtual = clubDetails.orcamento_transferencia ?? 0;
      const novoOrcamento = orcamentoAtual + receitaBilheteria;

      const { error: financeError } = await supabase
        .from("clubes")
        .update({ orcamento_transferencia: novoOrcamento })
        .eq("id", clubId);

      if (financeError) {
        console.error("🚨 Erro Crítico nas Finanças:", financeError);
        alert("O banco recusou a atualização financeira.");
        setIsAdvancing(false);
        return;
      }

      const resultadoFinal: MatchResult = {
        week: currentWeek, // Grava a rodada antes do incremento
        homeTeam: clubDetails.nome,
        awayTeam: "Sporting Alpha V0",
        homeScore,
        awayScore,
        scorers,
        possession,
        shots,
        fouls,
        revenue: receitaBilheteria,
      };

      // 💡 4. INTEGRAÇÃO DO HISTÓRICO CUMULATIVO
      const currentHistory = [...matchHistory, resultadoFinal];
      localStorage.setItem(
        "prancheta_match_history",
        JSON.stringify(currentHistory),
      );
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

  // 💡 CÁLCULO DAS MÉTRICAS DE CAMPANHA DA TEMPORADA
  const vitorias = matchHistory.filter((m) => m.homeScore > m.awayScore).length;
  const empates = matchHistory.filter(
    (m) => m.homeScore === m.awayScore,
  ).length;
  const derrotas = matchHistory.filter((m) => m.homeScore < m.awayScore).length;
  const pontos = vitorias * 3 + empates;

  // Captura os últimos 5 jogos para fazer a barra de forma recente
  const formaRecente = matchHistory.slice(-5);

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
                Rodando motores do Match Engine e salvando relatórios...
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

      {/* DASHBOARDS METRICAS EXPANSIBILIZADAS */}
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

        {/* 💡 CARD ADAPTADO: Agora exibe os pontos e cartel de Vitórias/Empates/Derrotas */}
        <Card className="bg-zinc-900 border-zinc-800 text-zinc-50">
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider">
              Rendimento na Liga
            </CardDescription>
            <CardTitle className="text-xl font-bold flex flex-col mt-0.5 space-y-1">
              <span className="text-emerald-400 text-2xl font-black font-mono">
                {pontos}{" "}
                <span className="text-xs font-sans text-zinc-400 font-normal">
                  PTS
                </span>
              </span>
              <span className="text-zinc-400 text-xs font-mono font-medium flex gap-3">
                <span className="text-emerald-400">{vitorias}V</span>
                <span className="text-amber-400">{empates}E</span>
                <span className="text-rose-400">{derrotas}D</span>
              </span>
            </CardTitle>
          </CardHeader>
        </Card>

        {/* 💡 CARD ADAPTADO: Exibe a sequência de forma recente tática */}
        <Card className="bg-zinc-900 border-zinc-800 text-zinc-50">
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider">
              Forma Recente (Últimos 5)
            </CardDescription>
            <CardTitle className="flex items-center gap-2 mt-2 h-8">
              {formaRecente.length === 0 ? (
                <span className="text-xs font-sans font-normal text-zinc-500 italic">
                  Nenhum jogo disputado
                </span>
              ) : (
                formaRecente.map((match, idx) => {
                  const isWin = match.homeScore > match.awayScore;
                  const isDraw = match.homeScore === match.awayScore;
                  return (
                    <span
                      key={idx}
                      className={`h-6 w-6 rounded-full flex items-center justify-center font-mono text-[10px] font-black border ${
                        isWin
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                          : isDraw
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                      }`}
                    >
                      {isWin ? "V" : isDraw ? "E" : "D"}
                    </span>
                  );
                })
              )}
            </CardTitle>
          </CardHeader>
        </Card>
      </section>

      {/* BLOCADO: CARD DO ÚLTIMO JOGO */}
      {lastMatch && (
        <Card className="bg-zinc-900 border-zinc-800 text-zinc-50 overflow-hidden shadow-xl shadow-black/30">
          <div className="bg-zinc-800/40 border-b border-zinc-800 px-6 py-3 flex justify-between items-center">
            <div className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
              <Trophy className="h-3.5 w-3.5 text-amber-500" /> Rodada{" "}
              {lastMatch.week} - Placar do Jogo
            </div>
            <Badge
              variant="outline"
              className="text-[10px] font-mono bg-zinc-900 text-emerald-400 border-emerald-500/20"
            >
              💰 Receita: +€ {(lastMatch.revenue ?? 0).toLocaleString("pt-PT")}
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

      {/* 💡 NOVO COMPONENTE VISUAL: LISTA HISTÓRICA COMPACTA DA TEMPORADA */}
      {matchHistory.length > 0 && (
        <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-500" />
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                Histórico de Partidas da Carreira
              </h2>
              <p className="text-xs text-zinc-400">
                Linha do tempo cronológica com a performance do time em todas as
                rodadas.
              </p>
            </div>
          </div>
          <div className="max-h-5 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950/30 p-2 space-y-2 font-mono scrollbar-thin">
            {[...matchHistory].reverse().map((match, index) => {
              const venceu = match.homeScore > match.awayScore;
              const empatou = match.homeScore === match.awayScore;
              return (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-zinc-900/50 p-3 rounded-lg border border-zinc-800/60 text-xs gap-2"
                >
                  <span className="text-zinc-500 font-bold">
                    RODADA {match.week}
                  </span>
                  <div className="flex items-center gap-2 font-sans font-semibold">
                    <span className="text-zinc-200">{match.homeTeam}</span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-xs font-bold ${
                        venceu
                          ? "bg-emerald-500/20 text-emerald-400"
                          : empatou
                            ? "bg-amber-500/20 text-amber-400"
                            : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {match.homeScore} - {match.awayScore}
                    </span>
                    <span className="text-zinc-400 text-xs font-normal">
                      {match.awayTeam}
                    </span>
                  </div>
                  <span className="text-zinc-400 text-[11px] font-sans">
                    📈 {match.possession}% Posse | 🎯 {match.shots} Chutes
                  </span>
                </div>
              );
            })}
          </div>
        </section>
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
