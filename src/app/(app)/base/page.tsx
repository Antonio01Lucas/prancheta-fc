"use client";

import { useEffect, useState } from "react";
import { baseService } from "@/services/baseService";
import { supabase } from "@/lib/supabase";
import { Jogador, Clube } from "@/types/game";
import { clubeService } from "@/services/clubeService";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils/playerUtils";
import { Baby, TrendingUp, Sparkles, AlertCircle, ArrowUpCircle } from "lucide-react";

const getOVRColor = (ovr: number) => {
  if (ovr >= 85) return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
  if (ovr >= 75) return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
  if (ovr >= 65) return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
  if (ovr >= 50) return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
  return 'text-red-400 bg-red-400/10 border-red-400/20';
};

export default function BasePage() {
  const [jogadores, setJogadores] = useState<Jogador[]>([]);
  const [nivelBase, setNivelBase] = useState(1);
  const [saldo, setSaldo] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [clube, setClube] = useState<Clube | null>(null);

  const loadData = async () => {
    try {
      // Pega o clube logado do serviço real
      const parsedClube = await clubeService.getClube();
      if (!parsedClube) return;
      setClube(parsedClube);

      const [baseData, { data: clubeDB }] = await Promise.all([
        baseService.buscarBase(parsedClube.id),
        supabase.from('clubes').select('nivel_base, saldo_caixa').eq('id', parsedClube.id).single()
      ]);

      setJogadores(baseData);
      setNivelBase(clubeDB?.nivel_base || 1);
      setSaldo(clubeDB?.saldo_caixa || 0);
    } catch {
      toast.error("Erro ao carregar dados da base.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []);

  const handleEvoluirBase = async () => {
    if (!clube) return;
    const custo = nivelBase * 1500000; // 1.5M, 3M, 4.5M...
    if (saldo < custo) {
      toast.error("Saldo insuficiente para melhorar as categorias de base.");
      return;
    }

    const toastId = toast.loading("Melhorando instalações da base...");
    try {
      await baseService.melhorarBase(clube.id, custo);
      toast.success("Instalações melhoradas com sucesso!", { id: toastId });
      loadData();
    } catch {
      toast.error("Erro ao melhorar instalações.", { id: toastId });
    }
  };

  const handlePromover = async (j: Jogador) => {
    if (!clube) return;
    const salarioSugerido = Math.max(1000, j.criacao * 30); // Fórmula básica salarial
    
    if (!window.confirm(`Deseja promover ${j.nome} ao profissional com salário semanal de ${formatCurrency(salarioSugerido)}?`)) return;

    const toastId = toast.loading("Promovendo jogador...");
    try {
      await baseService.promoverJogador(j.id, clube.id, salarioSugerido);
      toast.success(`${j.nome} foi promovido e já pode ser escalado!`, { id: toastId });
      loadData();
    } catch {
      toast.error("Erro ao promover jogador.", { id: toastId });
    }
  };

  // Helper de Potencial Oculto (Olheiro)
  const renderPotencial = (potencial: number) => {
    if (potencial >= 90) return <span className="text-amber-400 font-bold">⭐⭐⭐⭐⭐ Elite</span>;
    if (potencial >= 80) return <span className="text-yellow-400 font-bold">⭐⭐⭐⭐ Ótimo</span>;
    if (potencial >= 70) return <span className="text-green-400 font-bold">⭐⭐⭐ Bom</span>;
    if (potencial >= 60) return <span className="text-neutral-400">⭐⭐ Regular</span>;
    return <span className="text-neutral-500">⭐ Fraco</span>;
  };

  if (isLoading) {
    return <div className="flex h-full items-center justify-center p-8"><p className="animate-pulse text-neutral-400">Visitando o Centro de Treinamento da Base...</p></div>;
  }

  const custoEvolucao = nivelBase * 1500000;

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8 w-full max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Baby className="w-8 h-8 text-blue-500" />
            Categorias de Base (Sub-20)
          </h1>
          <p className="text-neutral-400 mt-1">
            Desenvolva os jovens do clube. O nível da sua infraestrutura dita o quão longe e rápido eles vão chegar.
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-neutral-500 mb-1">Saldo em Caixa</p>
          <p className="text-xl font-mono font-bold text-green-400">{formatCurrency(saldo)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-neutral-900/50 border-neutral-800 p-6 md:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-6 h-6 text-emerald-500" />
              <h2 className="text-xl font-bold">Nível da Instalação</h2>
            </div>
            <p className="text-neutral-400 text-sm mb-4">
              A cada nível, os jogadores da base ganham atributos mais rapidamente por semana.
            </p>
            
            <div className="flex gap-2 mb-6">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <div 
                  key={lvl} 
                  className={`flex-1 h-3 rounded-full ${nivelBase >= lvl ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-neutral-800'}`}
                />
              ))}
            </div>
          </div>
          
          <div className="flex justify-between items-center bg-black/40 p-4 rounded-lg border border-neutral-800/50">
            <div>
              <p className="text-xs text-neutral-500 uppercase font-bold tracking-wider mb-1">Próximo Nível</p>
              <p className="font-mono text-lg">{nivelBase >= 5 ? "NÍVEL MÁXIMO" : formatCurrency(custoEvolucao)}</p>
            </div>
            <button
              onClick={handleEvoluirBase}
              disabled={nivelBase >= 5 || saldo < custoEvolucao}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-md transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]"
            >
              Melhorar Infraestrutura
            </button>
          </div>
        </Card>

        <Card className="bg-linear-to-br from-blue-900/40 to-neutral-900 border-blue-900/50 p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Sparkles className="w-24 h-24 text-blue-400" />
          </div>
          <h3 className="text-lg font-bold text-blue-100 mb-2 relative z-10">Fornada Anual</h3>
          <p className="text-sm text-blue-200/70 mb-4 relative z-10 leading-relaxed">
            Todo dia <span className="font-bold text-blue-300">1º de Janeiro</span>, a IA avaliará seu Sub-20. Jogadores mais velhos (20+) serão promovidos automaticamente se forem craques, ou dispensados. Novas promessas de 15 anos ocuparão as vagas geradas.
          </p>
          <div className="flex items-center gap-2 text-xs text-blue-400/80 bg-blue-950/50 p-2 rounded-md border border-blue-900/50 relative z-10">
            <AlertCircle className="w-4 h-4" />
            <span>Mantenha o nível alto antes da virada do ano!</span>
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Plantel Sub-20 ({jogadores.length}/26)</h2>
          <span className="text-xs text-neutral-500 uppercase tracking-widest font-bold px-3 py-1 bg-neutral-900 rounded-full border border-neutral-800">Visualização do Olheiro</span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-neutral-800 shadow-xl bg-neutral-900/50 backdrop-blur-sm">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-neutral-400 uppercase bg-black/60 border-b border-neutral-800">
              <tr>
                <th className="px-4 py-4 font-medium tracking-wider">Jogador</th>
                <th className="px-4 py-4 font-medium tracking-wider text-center">Idade</th>
                <th className="px-4 py-4 font-medium tracking-wider text-center">Posição</th>
                <th className="px-4 py-4 font-medium tracking-wider text-center">OVR (Atual)</th>
                <th className="px-4 py-4 font-medium tracking-wider">Potencial (Olheiro)</th>
                <th className="px-4 py-4 font-medium tracking-wider text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50">
              {jogadores.map((j) => (
                <tr key={j.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-4 py-3 font-medium text-neutral-200">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)]"></div>
                      {j.nome}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center text-neutral-400">{j.idade}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="px-2 py-1 text-xs font-bold rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                      {j.posicao}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 text-xs font-bold rounded ${getOVRColor(j.criacao)}`}>
                      {Math.floor(j.criacao)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {renderPotencial(j.potencial_oculto)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handlePromover(j)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium rounded transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    >
                      <ArrowUpCircle className="w-3.5 h-3.5" />
                      Promover
                    </button>
                  </td>
                </tr>
              ))}
              
              {jogadores.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-neutral-500">
                    Nenhum jogador encontrado na base. Aguarde a Fornada Anual ou verifique se o banco de dados foi populado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
