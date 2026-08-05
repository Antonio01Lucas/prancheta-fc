"use client";

import { useState } from "react";
import { useClube } from "@/hooks/useClube";
import { financeService, UPGRADE_COSTS } from "@/services/financeService";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Wallet, TrendingDown, Hammer, AlertTriangle, Users, Building, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function FinancasPage() {
  const { data: clube, isLoading, refetch } = useClube();
  
  // Local state for sliders so it doesn't wait for DB
  const [precos, setPrecos] = useState<{ geral: number, arquibancada: number, cadeira: number, camarote: number } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Sync state on load
  if (clube && !precos) {
    setPrecos(clube.precos_ingressos || { geral: 30, arquibancada: 60, cadeira: 120, camarote: 300 });
  }

  if (isLoading || !clube || !precos) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-neutral-400 animate-pulse font-medium">Carregando finanças do clube...</p>
      </div>
    );
  }

  const handleSavePrices = async () => {
    try {
      setIsSaving(true);
      await financeService.updateTicketPrices(clube.id, precos);
      refetch(); // Refresh the club data
      toast.success("Preços dos ingressos atualizados!");
    } catch (e) {
      console.error(e);
      toast.error("Erro ao salvar preços.");
    } finally {
      setIsSaving(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'EUR' }).format(value);
  };

  const handleUpgradeCT = async () => {
    try {
      await financeService.upgradeCT(clube);
      refetch();
      toast.success("Centro de Treinamento evoluído com sucesso!");
    } catch (e: unknown) {
      toast.error((e as Error).message || "Erro ao melhorar o CT.");
    }
  };

  const handleUpgradeDM = async () => {
    try {
      await financeService.upgradeDM(clube);
      refetch();
      toast.success("Departamento Médico evoluído com sucesso!");
    } catch (e: unknown) {
      toast.error((e as Error).message || "Erro ao melhorar o DM.");
    }
  };

  const folhaMensal = (clube.folha_salarial_atual / 7) * 30;
  const manutencaoMensal = ((clube.nivel_ct + clube.nivel_dm) * 500) * 30;
  const despesaFixaMensal = folhaMensal + manutencaoMensal;

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full pb-20 custom-scrollbar">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Wallet className="w-8 h-8 text-emerald-500" />
            Finanças & Infraestrutura
          </h1>
          <p className="text-neutral-400 mt-1">
            Gerencie o caixa, precifique ingressos e expanda as instalações do {clube.nome}.
          </p>
        </div>
      </div>

      {clube.em_recuperacao_judicial && (
        <div className="bg-red-950/40 border border-red-900 rounded-lg p-4 flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-red-500" />
          <div>
            <h3 className="font-bold text-red-400">Recuperação Judicial</h3>
            <p className="text-sm text-red-300">O clube está falido. Suas finanças estão sob intervenção da federação!</p>
          </div>
        </div>
      )}

      {/* OVERVIEW CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-neutral-400 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" /> Saldo em Caixa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${clube.saldo_caixa >= 0 ? 'text-white' : 'text-red-500'}`}>
              {formatCurrency(clube.saldo_caixa)}
            </div>
            <p className="text-xs text-neutral-500 mt-1">Disponível para infraestrutura.</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-neutral-400 flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-red-400" /> Despesas Fixas (Mensal)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">
              {formatCurrency(despesaFixaMensal)}
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Salários e Manutenção descontados diariamente.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-neutral-400 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" /> Sócios Torcedores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-indigo-400">
              {clube.socios_torcedores.toLocaleString()}
            </div>
            <p className="text-xs text-neutral-500 mt-1">Público garantido todo jogo em casa.</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* TICKETING */}
        <Card className="bg-neutral-900 border-neutral-800 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Building className="w-5 h-5 text-yellow-500" /> Bilheteria do Estádio
            </CardTitle>
            <CardDescription className="text-neutral-400">
              Capacidade: {clube.capacidade_estadio.toLocaleString()} lugares. Ajuste os preços com sabedoria para lotar o estádio.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 flex-1">
            
            {/* Geral */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="font-semibold text-neutral-300">Geral (40% da lotação)</span>
                <span className="text-emerald-400 font-bold">{formatCurrency(precos.geral)}</span>
              </div>
              <Slider 
                value={[precos.geral]} 
                min={5} max={100} step={5}
                onValueChange={(val) => setPrecos({...precos, geral: Array.isArray(val) ? val[0] : val})}
              />
            </div>

            {/* Arquibancada */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="font-semibold text-neutral-300">Arquibancada (30%)</span>
                <span className="text-emerald-400 font-bold">{formatCurrency(precos.arquibancada)}</span>
              </div>
              <Slider 
                value={[precos.arquibancada]} 
                min={20} max={200} step={10}
                onValueChange={(val) => setPrecos({...precos, arquibancada: Array.isArray(val) ? val[0] : val})}
              />
            </div>

            {/* Cadeira */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="font-semibold text-neutral-300">Cadeira (20%)</span>
                <span className="text-emerald-400 font-bold">{formatCurrency(precos.cadeira)}</span>
              </div>
              <Slider 
                value={[precos.cadeira]} 
                min={50} max={400} step={10}
                onValueChange={(val) => setPrecos({...precos, cadeira: Array.isArray(val) ? val[0] : val})}
              />
            </div>

            {/* Camarote */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="font-semibold text-neutral-300">Camarote VIP (10%)</span>
                <span className="text-emerald-400 font-bold">{formatCurrency(precos.camarote)}</span>
              </div>
              <Slider 
                value={[precos.camarote]} 
                min={100} max={1000} step={50}
                onValueChange={(val) => setPrecos({...precos, camarote: Array.isArray(val) ? val[0] : val})}
              />
            </div>
            
            <div className="pt-4 flex justify-end border-t border-neutral-800">
              <Button onClick={handleSavePrices} disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-500">
                {isSaving ? "Salvando..." : "Aplicar Preços"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* INFRAESTRUTURA */}
        <Card className="bg-neutral-900 border-neutral-800 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Hammer className="w-5 h-5 text-orange-500" /> Infraestrutura do Clube
            </CardTitle>
            <CardDescription className="text-neutral-400">
              Melhore o CT para jogadores cansarem menos, e o DM para recuperar lesões mais rápido.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 flex-1">
            
            {/* CT */}
            <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg text-white">Centro de Treinamento</h3>
                <p className="text-sm text-neutral-500">Nível Atual: <span className="font-bold text-orange-400">{clube.nivel_ct} / 5</span></p>
                {clube.nivel_ct < 5 && (
                  <p className="text-xs text-neutral-400 mt-2">Custo de Melhoria: {formatCurrency(UPGRADE_COSTS[clube.nivel_ct + 1])}</p>
                )}
              </div>
              <Button 
                onClick={handleUpgradeCT} 
                disabled={clube.nivel_ct >= 5 || clube.saldo_caixa < UPGRADE_COSTS[clube.nivel_ct + 1]}
                variant={clube.nivel_ct >= 5 ? "secondary" : "default"}
              >
                {clube.nivel_ct >= 5 ? "Nível Máximo" : "Melhorar CT"}
              </Button>
            </div>

            {/* DM */}
            <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg text-white">Departamento Médico</h3>
                <p className="text-sm text-neutral-500">Nível Atual: <span className="font-bold text-red-400">{clube.nivel_dm} / 5</span></p>
                {clube.nivel_dm < 5 && (
                  <p className="text-xs text-neutral-400 mt-2">Custo de Melhoria: {formatCurrency(UPGRADE_COSTS[clube.nivel_dm + 1])}</p>
                )}
              </div>
              <Button 
                onClick={handleUpgradeDM} 
                disabled={clube.nivel_dm >= 5 || clube.saldo_caixa < UPGRADE_COSTS[clube.nivel_dm + 1]}
                variant={clube.nivel_dm >= 5 ? "secondary" : "default"}
              >
                {clube.nivel_dm >= 5 ? "Nível Máximo" : "Melhorar DM"}
              </Button>
            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
}
