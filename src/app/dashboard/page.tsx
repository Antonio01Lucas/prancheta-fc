"use client"; // Necessário porque consumimos estados, efeitos e hooks de cliente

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
// 💡 Importamos o Loader para fazer o spin do processamento
import { Loader2, Calendar } from "lucide-react";

export default function HomePage() {
  const router = useRouter();

  // Estados para reter as escolhas vindas da tela de criação de carreira
  const [clubId, setClubId] = useState<number | null>(null);
  const [managerName, setManagerName] = useState<string>("");

  // 💡 ESTADOS DO MOTOR DO TEMPO (Simulados localmente por enquanto)
  const [currentWeek, setCurrentWeek] = useState<number>(1);
  const [isAdvancing, setIsAdvancing] = useState<boolean>(false);

  /**
   * Ciclo de Vida: Executado assim que o componente monta no navegador.
   */
  useEffect(() => {
    const storedClubId = localStorage.getItem("prancheta_club_id");
    const storedManagerName = localStorage.getItem("prancheta_manager_name");

    if (!storedClubId || !storedManagerName) {
      router.push("/");
      return;
    }

    setTimeout(() => {
      setClubId(Number(storedClubId));
      setManagerName(storedManagerName);
    }, 0);
  }, [router]);

  // Consumimos os nossos hooks passando o ID dinâmico
  const { clubDetails, isLoadingClubDetails } = useClub(clubId ?? undefined);
  const { squad, isLoadingSquad } = useSquad(clubId ?? undefined);

  /**
   * ⏳ GATILHO DO MOTOR DO TEMPO
   * Simula o processamento da rodada (cansaço, táticas, finanças) antes de passar a semana.
   */
  const handleAdvanceWeek = () => {
    if (isAdvancing) return;

    setIsAdvancing(true);

    // Simulamos um delay de 2 segundos para dar peso dramático ao processamento
    setTimeout(() => {
      setCurrentWeek((prev) => prev + 1);
      setIsAdvancing(false);
    }, 2000);
  };

  // Estado de carregamento visual inicial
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

  return (
    <main className="min-h-screen w-full bg-zinc-950 p-6 text-zinc-50 space-y-6 relative">
      {/* OVERLAY VISUAL: Se estiver a processar a rodada, tranca o ecrã com uma mensagem tensa */}
      {isAdvancing && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center transition-all animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-sm text-center space-y-4 shadow-2xl shadow-emerald-500/5">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400 mx-auto" />
            <div className="space-y-1">
              <h3 className="font-bold text-lg tracking-tight">
                Processando Calendário
              </h3>
              <p className="text-xs text-zinc-400">
                Calculando desgaste físico, relatórios financeiros e resultados
                da rodada...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HEADER: Informações Gerais do Clube Dinâmico */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-800 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {clubDetails?.nome || "Clube Não Encontrado"}
          </h1>
          <p className="text-sm text-zinc-400">
            Treinador Atual:{" "}
            <span className="text-emerald-400 font-semibold">
              {managerName}
            </span>
          </p>
        </div>

        {/* LADO DIREITO: Semana Atual, Divisão e o grande Botão Avançar */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          {/* Indicador de Semana */}
          <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs font-mono">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <span className="text-zinc-400">SEMANA:</span>
            <strong className="text-zinc-100">{currentWeek} / 38</strong>
          </div>

          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-3 py-1.5 hover:bg-emerald-500/10">
              SÉRIE {clubDetails?.divisao || "N/A"}
            </Badge>

            {/* 🔥 O BOTÃO DO GAME LOOP */}
            <Button
              onClick={handleAdvanceWeek}
              disabled={isAdvancing}
              className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold tracking-wide shadow-lg shadow-emerald-500/10 transition-all flex items-center gap-2 h-9"
            >
              {isAdvancing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                "Avançar Semana"
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* METRICAS FINANCEIRAS E DE INFRAESTRUTURA */}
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
              Folha Salarial (Atual / Máxima)
            </CardDescription>
            <CardTitle className="text-xl font-bold">
              €{" "}
              {(clubDetails?.folha_salarial_atual ?? 0).toLocaleString("pt-PT")}
              <span className="text-zinc-500 text-sm font-normal">
                {" "}
                / €{" "}
                {(clubDetails?.folha_salarial_maxima ?? 0).toLocaleString(
                  "pt-PT",
                )}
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
                Dep. Médico:{" "}
                <strong className="text-amber-400">
                  {clubDetails?.nivel_dm ?? 1}/5
                </strong>
              </span>
            </CardTitle>
          </CardHeader>
        </Card>
      </section>

      {/* TABELA DE ELENCO / PLANTEL PRINCIPAL */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight">
            Plantel Profissional
          </h2>
          <p className="text-xs text-zinc-400">
            Visão geral sobre os macro-atributos e condições médicas dos atletas
            disponíveis.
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
                <TableHead className="text-zinc-300">Nome</TableHead>
                <TableHead className="text-zinc-300 text-center">Pos</TableHead>
                <TableHead className="text-zinc-300 text-center">
                  Idade
                </TableHead>
                <TableHead className="text-zinc-300 text-center">
                  Criação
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
                <TableHead className="text-zinc-300 text-right">
                  Forma Física
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {squad.map((player: Jogador) => (
                <TableRow
                  key={player.id}
                  className="border-zinc-800 hover:bg-zinc-800/40 transition-colors"
                >
                  <TableCell className="font-medium">{player.nome}</TableCell>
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
                  <TableCell className="text-center font-mono">
                    {player.criacao}
                  </TableCell>
                  <TableCell className="text-center font-mono">
                    {player.finalizacao}
                  </TableCell>
                  <TableCell className="text-center font-mono">
                    {player.desarme}
                  </TableCell>
                  <TableCell className="text-center font-mono">
                    {player.stamina}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`font-mono font-semibold ${player.forma_fisica < 80 ? "text-red-400" : "text-emerald-400"}`}
                    >
                      {player.forma_fisica}%
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </main>
  );
}
