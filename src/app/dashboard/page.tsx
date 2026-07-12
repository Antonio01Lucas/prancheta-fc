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
import { Loader2, Calendar, Shield, Users, UserCheck } from "lucide-react";
import { supabase } from "@/services/supabaseClient";

export default function HomePage() {
  const router = useRouter();

  const [clubId, setClubId] = useState<number | null>(null);
  const [managerName, setManagerName] = useState<string>("");
  const [isAdvancing, setIsAdvancing] = useState<boolean>(false);

  // 💡 Inicializa o estado da semana como 1 por padrão
  const [currentWeek, setCurrentWeek] = useState<number>(1);
  const [titularIds, setTitularIds] = useState<number[]>([]);

  /**
   * Ciclo de Vida: Resgata as variáveis e a semana salva no localStorage
   */
  useEffect(() => {
    const storedClubId = localStorage.getItem("prancheta_club_id");
    const storedManagerName = localStorage.getItem("prancheta_manager_name");
    // 💡 Tenta ler a semana salva. Se não existir, assume a semana 1
    const storedWeek = localStorage.getItem("prancheta_current_week") || "1";

    if (!storedClubId || !storedManagerName) {
      router.push("/");
      return;
    }

    setTimeout(() => {
      setClubId(Number(storedClubId));
      setManagerName(storedManagerName);
      setCurrentWeek(Number(storedWeek)); // Garante que a semana persiste após o reload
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
   * ⏳ MOTOR DO TEMPO REAL (Com Persistência de Semana)
   */
  const handleAdvanceWeek = async () => {
    if (isAdvancing || !squad || squad.length === 0) return;

    setIsAdvancing(true);

    try {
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
        console.error(
          "🚨 Erro Crítico do Supabase detectado:",
          jogadoresComErro,
        );
        alert(
          "O banco recusou a atualização. Verifique o console do navegador (F12).",
        );
        setIsAdvancing(false);
        return;
      }

      // 💡 CÁLCULO DO NOVO SAVE LOCAL:
      // Calculamos a próxima semana e guardamos no localStorage ANTES do recarregamento
      const nextWeek = currentWeek + 1;
      localStorage.setItem("prancheta_current_week", String(nextWeek));

      // Dispara o recarregamento para trazer as staminas novas do banco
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
      {isAdvancing && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center transition-all">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-sm text-center space-y-4 shadow-2xl">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400 mx-auto" />
            <div className="space-y-1">
              <h3 className="font-bold text-lg tracking-tight">
                Processando Calendário
              </h3>
              <p className="text-xs text-zinc-400">
                Calculando desgaste de quem jogou e recuperação dos poupados...
              </p>
            </div>
          </div>
        </div>
      )}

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
