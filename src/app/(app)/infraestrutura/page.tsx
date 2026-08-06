"use client";

import { useState } from "react";
import { useClube } from "@/hooks/useClube";
import { financeService, UPGRADE_COSTS } from "@/services/financeService";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ActivitySquare, Hammer, Stethoscope, Baby, Wallet, ArrowUpCircle } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function InfraestruturaPage() {
  const { data: clube, isLoading, isError } = useClube();
  const queryClient = useQueryClient();
  const [isUpgrading, setIsUpgrading] = useState(false);

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-neutral-400 animate-pulse">Carregando infraestrutura...</p>
      </div>
    );
  }

  if (isError || !clube) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-red-400">Erro ao carregar dados do clube.</p>
      </div>
    );
  }

  const handleUpgrade = async (type: "CT" | "DM" | "BASE") => {
    setIsUpgrading(true);
    const toastId = toast.loading(`Melhorando ${type}...`);
    try {
      if (type === "CT") {
        await financeService.upgradeCT(clube);
      } else if (type === "DM") {
        await financeService.upgradeDM(clube);
      } else if (type === "BASE") {
        await financeService.upgradeBase(clube);
      }
      queryClient.invalidateQueries({ queryKey: ["clube_principal"] });
      toast.success(`${type} melhorado com sucesso!`, { id: toastId });
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : `Erro ao melhorar ${type}.`;
      toast.error(errorMessage, { id: toastId });
    } finally {
      setIsUpgrading(false);
    }
  };

  const formatMoney = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
  };

  const renderUpgradeCard = (
    title: string,
    description: string,
    icon: React.ReactNode,
    currentLevel: number,
    type: "CT" | "DM" | "BASE",
    colorClass: string
  ) => {
    const isMaxLevel = currentLevel >= 5;
    const nextLevel = currentLevel + 1;
    const cost = isMaxLevel ? 0 : UPGRADE_COSTS[nextLevel];
    const canAfford = clube.saldo_caixa >= cost;

    return (
      <Card className="bg-neutral-900 border-neutral-800 shadow-xl overflow-hidden relative">
        <div className={`absolute top-0 right-0 w-32 h-32 opacity-5 rounded-bl-full ${colorClass}`} />
        <CardHeader className="flex flex-row items-center gap-4 pb-2 z-10">
          <div className={`p-3 rounded-xl bg-neutral-950 border border-neutral-800 ${colorClass.replace("bg-", "text-")}`}>
            {icon}
          </div>
          <div>
            <CardTitle className="text-xl">{title}</CardTitle>
            <CardDescription className="text-neutral-400 mt-1">{description}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="mt-4 z-10 relative">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-sm text-neutral-500 mb-1">Nível Atual</p>
              <p className="text-3xl font-black text-white">
                {currentLevel} <span className="text-sm font-medium text-neutral-600">/ 5</span>
              </p>
            </div>
            {!isMaxLevel && (
              <div className="text-right">
                <p className="text-sm text-neutral-500 mb-1">Custo da Reforma</p>
                <p className={`font-bold ${canAfford ? 'text-neutral-200' : 'text-red-400'}`}>
                  {formatMoney(cost)}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6">
            <Button
              onClick={() => handleUpgrade(type)}
              disabled={isMaxLevel || !canAfford || isUpgrading}
              className={`w-full font-bold ${isMaxLevel ? 'bg-neutral-800 text-neutral-500' : colorClass.replace("text-", "bg-") + " text-white"}`}
            >
              {isMaxLevel ? (
                "Nível Máximo Alcançado"
              ) : (
                <>
                  <ArrowUpCircle className="w-5 h-5 mr-2" />
                  Evoluir para Nível {nextLevel}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="flex flex-col h-full relative overflow-y-auto">
      {/* Header */}
      <div className="h-32 p-6 flex items-end justify-between relative overflow-hidden shrink-0 border-b border-neutral-800 bg-neutral-900">
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent z-0" />
        <div className="relative z-10 flex w-full justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-md flex items-center gap-3">
              <ActivitySquare className="w-8 h-8 text-blue-500" />
              Infraestrutura
            </h1>
            <p className="text-neutral-300 font-medium drop-shadow-sm mt-1">
              Melhore as instalações do clube para ter vantagens na partida e no mercado.
            </p>
          </div>
          
          <div className="flex flex-col items-end gap-1 bg-black/40 px-4 py-2 rounded-lg border border-neutral-800">
             <span className="text-sm text-neutral-400 flex items-center gap-1"><Wallet className="w-4 h-4" /> Saldo em Caixa</span>
             <span className="text-xl font-bold text-emerald-400">{formatMoney(clube.saldo_caixa)}</span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {renderUpgradeCard(
            "Centro de Treinamento",
            "Aumenta a qualidade dos treinos, ajudando jogadores a recuperarem a forma física mais rapidamente após as partidas.",
            <Hammer className="w-6 h-6" />,
            clube.nivel_ct,
            "CT",
            "bg-blue-500 text-blue-500 hover:bg-blue-600"
          )}

          {renderUpgradeCard(
            "Departamento Médico",
            "Reduz significativamente a gravidade e o tempo de recuperação de lesões dos seus atletas durante a temporada.",
            <Stethoscope className="w-6 h-6" />,
            clube.nivel_dm,
            "DM",
            "bg-red-500 text-red-500 hover:bg-red-600"
          )}

          {renderUpgradeCard(
            "Categorias de Base",
            "Melhora a qualidade técnica e o potencial dos jovens jogadores que chegam ao clube na fornada anual.",
            <Baby className="w-6 h-6" />,
            clube.nivel_base,
            "BASE",
            "bg-purple-500 text-purple-500 hover:bg-purple-600"
          )}
        </div>
      </div>
    </div>
  );
}
