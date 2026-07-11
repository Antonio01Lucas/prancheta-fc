"use client"; // Tela interativa de formulário com estados de cliente

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useClub } from "@/hooks/useClub";
import { Clube } from "@/types/game";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function SelectClubPage() {
  const router = useRouter();
  const { clubs, isLoadingClubs } = useClub();

  // Estados locais do formulário de criação de carreira
  const [managerName, setManagerName] = useState("");
  const [selectedClubId, setSelectedClubId] = useState<number | null>(null);

  // Validação: Só permite avançar se digitou o nome e escolheu um time
  const isFormValid = managerName.trim().length >= 3 && selectedClubId !== null;

  /**
   * Inicializa oficialmente a carreira do treinador.
   * Salva os dados de escolha no localStorage e despacha o jogador para o HUB.
   */
  const handleStartCareer = () => {
    if (!isFormValid) return;

    // Buscamos o objeto completo do clube selecionado para guardar referências rápidas
    const chosenClub = clubs.find((c: Clube) => c.id === selectedClubId);

    if (chosenClub) {
      localStorage.setItem("prancheta_manager_name", managerName.trim());
      localStorage.setItem("prancheta_club_id", String(chosenClub.id));

      // Chuta o treinador direto para a dashboard do clube escolhido
      router.push("/dashboard");
    }
  };

  if (isLoadingClubs) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-zinc-950 text-zinc-50">
        <div className="text-center space-y-2">
          <p className="text-xl font-bold tracking-wider animate-pulse font-mono text-emerald-400">
            LOADING DATABASE...
          </p>
          <p className="text-sm text-zinc-500">
            Mapeando clubes e mercados ativos...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-50 p-4 md:p-8 flex items-center justify-center">
      <div className="w-full max-w-4xl space-y-8">
        {/* CABEÇALHO */}
        <header className="text-center md:text-left space-y-1">
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            NOVA CARREIRA
          </h1>
          <p className="text-sm text-zinc-400">
            Configure o seu perfil e selecione o seu desafio inicial.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* COLUNA ESQUERDA: Form do Treinador */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
            <h2 className="text-lg font-bold tracking-tight text-emerald-400 border-b border-zinc-800 pb-2">
              Ficha do Treinador
            </h2>

            <div className="space-y-2">
              <Label
                htmlFor="manager-name"
                className="text-zinc-300 font-medium"
              >
                Nome do Treinador
              </Label>
              <Input
                id="manager-name"
                placeholder="Ex: Pep Guardiola"
                maxLength={30}
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                className="bg-zinc-950 border-zinc-800 text-zinc-50 focus-visible:ring-emerald-500"
              />
              <p className="text-[11px] text-zinc-500">
                Mínimo de 3 caracteres para validação da licença.
              </p>
            </div>

            {/* Painel Informativo Lateral */}
            <div className="rounded-lg bg-zinc-950/50 p-4 border border-zinc-800 text-xs text-zinc-400 space-y-2">
              <p className="font-semibold text-zinc-300">
                Regras de Contratação:
              </p>
              <p>
                Ao assinar o vínculo profissional, receberá controle total sobre
                as finanças, escalações e upgrades de infraestrutura do clube
                escolhido.
              </p>
            </div>

            {/* Botão de Confirmação */}
            <Button
              onClick={handleStartCareer}
              disabled={!isFormValid}
              className="w-full font-bold tracking-wide transition-all disabled:opacity-30 bg-emerald-500 text-zinc-950 hover:bg-emerald-600 disabled:hover:bg-emerald-500"
            >
              Assinar Contrato e Iniciar
            </Button>
          </div>

          {/* COLUNA DIREITA: Lista de Clubes (Ocupa 2 colunas no grid) */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-lg font-bold tracking-tight text-zinc-200 pl-1">
              Escolha a sua Equipa
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-500px overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-800">
              {clubs.map((club: Clube) => {
                const isSelected = selectedClubId === club.id;

                return (
                  <Card
                    key={club.id}
                    onClick={() => setSelectedClubId(club.id)}
                    className={`cursor-pointer transition-all border bg-zinc-900 text-zinc-50 hover:border-zinc-700 ${
                      isSelected
                        ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-lg shadow-emerald-500/5 bg-zinc-900/90"
                        : "border-zinc-800"
                    }`}
                  >
                    <CardHeader className="p-4 space-y-3">
                      {/* Distintivo de Divisão e Reputação */}
                      <div className="flex justify-between items-center">
                        <Badge
                          className="bg-zinc-800 text-zinc-300 font-bold border-zinc-700"
                          variant="outline"
                        >
                          SÉRIE {club.divisao}
                        </Badge>
                        <span className="text-[11px] text-zinc-500 font-mono">
                          Rep: {club.reputacao}/100
                        </span>
                      </div>

                      {/* Nome do Time */}
                      <div>
                        <CardTitle className="text-lg font-bold tracking-tight">
                          {club.nome}
                        </CardTitle>
                        <CardDescription className="text-zinc-500 text-xs mt-0.5">
                          Orçamento e Finanças
                        </CardDescription>
                      </div>

                      {/* Dados Financeiros Rápidos */}
                      <div className="pt-2 border-t border-zinc-800/60 flex justify-between items-center text-xs">
                        <span className="text-zinc-400">Verba de Caixa:</span>
                        <span className="font-mono font-semibold text-emerald-400">
                          €{" "}
                          {club.orcamento_transferencia.toLocaleString("pt-PT")}
                        </span>
                      </div>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
