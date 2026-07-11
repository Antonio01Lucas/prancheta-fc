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

export default function HomePage() {
  const router = useRouter();

  // Estados para reter as escolhas vindas da tela de criação de carreira
  const [clubId, setClubId] = useState<number | null>(null);
  const [managerName, setManagerName] = useState<string>("");

  /**
   * Ciclo de Vida: Executado assim que o componente monta no navegador.
   * Resgata as variáveis locais ou redireciona o intruso para o menu inicial.
   */
  useEffect(() => {
    const storedClubId = localStorage.getItem("prancheta_club_id");
    const storedManagerName = localStorage.getItem("prancheta_manager_name");

    // Segurança tática: Se não houver dados salvos, expulsa para o menu principal
    if (!storedClubId || !storedManagerName) {
      router.push("/");
      return;
    }

    // 💡 Envolvemos no setTimeout para tirar a atualização do fluxo síncrono do mount.
    // Isso evita renderizações em cascata e limpa o erro do ESLint!
    setTimeout(() => {
      setClubId(Number(storedClubId));
      setManagerName(storedManagerName);
    }, 0);
  }, [router]);

  // Consumimos os nossos hooks passando o ID dinâmico descoberto no localStorage
  // Se o clubId ainda for nulo (primeiro render), passamos undefined para congelar a query
  const { clubDetails, isLoadingClubDetails } = useClub(clubId ?? undefined);
  const { squad, isLoadingSquad } = useSquad(clubId ?? undefined);

  // Estado de carregamento visual enquanto o circuito valida o ID e busca no Supabase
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
    <main className="min-h-screen w-full bg-zinc-950 p-6 text-zinc-50 space-y-6">
      {/* HEADER: Informações Gerais do Clube Dinâmico */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-800 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {clubDetails?.nome || "Clube Não Encontrado"}
          </h1>
          {/* Aqui injetamos o nome do treinador que você digitou no formulário */}
          <p className="text-sm text-zinc-400">
            Treinador Atual:{" "}
            <span className="text-emerald-400 font-semibold">
              {managerName}
            </span>
          </p>
        </div>

        {/* Distintivo de Divisão */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400 uppercase tracking-widest">
            Divisão Atual:
          </span>
          <Badge className="bg-emerald-500 hover:bg-emerald-600 font-bold px-3 py-1 text-zinc-950">
            SÉRIE {clubDetails?.divisao || "N/A"}
          </Badge>
        </div>
      </header>

      {/* METRICAS FINANCEIRAS E DE INFRAESTRUTURA */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balanço de Transferências */}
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

        {/* Limite de Salários (FPF - Fair Play Financeiro) */}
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

        {/* Nível das Instalações */}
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
