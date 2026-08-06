"use client";

import { useState, useEffect } from "react";
import { useClube } from "@/hooks/useClube";
import { mercadoService } from "@/services/mercadoService";
import { Jogador, Negociacao, GameState } from "@/types/game";
import { calculateOVR, formatCurrency } from "@/lib/utils/playerUtils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRightLeft, Search, UserCheck, XCircle, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

export default function MercadoPage() {
  const { data: clube, isLoading: isClubeLoading } = useClube();
  
  const [jogadores, setJogadores] = useState<Jogador[]>([]);
  const [negociacoes, setNegociacoes] = useState<Negociacao[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState<"mercado" | "negociacoes">("mercado");
  const [busca, setBusca] = useState("");
  const [apenasBase, setApenasBase] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);

  // Modal State
  const [jogadorSelecionado, setJogadorSelecionado] = useState<Jogador | null>(null);
  const [propostaPasse, setPropostaPasse] = useState("");
  const [propostaSalario, setPropostaSalario] = useState("");
  const [enviandoProposta, setEnviandoProposta] = useState(false);

  const loadData = async () => {
    if (!clube) return;
    setIsLoading(true);
    try {
      const [jogadoresData, negociacoesData, gsData] = await Promise.all([
        mercadoService.buscarMercado(clube.id),
        mercadoService.buscarMinhasNegociacoes(clube.id),
        supabase.from('game_state').select('*').single()
      ]);
      setJogadores(jogadoresData);
      setNegociacoes(negociacoesData);
      setGameState(gsData.data);
    } catch (error: unknown) {
      console.error(error);
      toast.error("Erro ao carregar mercado.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (clube) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clube]);

  const handleAbrirProposta = (jogador: Jogador) => {
    setJogadorSelecionado(jogador);
    setPropostaPasse(jogador.valor_mercado.toString());
    setPropostaSalario((jogador.salario_semanal * 1.2).toString()); // Sugere 20% de aumento
  };

  const handleEnviarProposta = async () => {
    if (!jogadorSelecionado || !clube || !gameState) return;
    setEnviandoProposta(true);
    try {
      await mercadoService.enviarProposta(
        jogadorSelecionado,
        clube.id,
        Number(propostaPasse),
        Number(propostaSalario),
        gameState.data_atual
      );
      toast.success(`Proposta enviada ao clube por ${jogadorSelecionado.nome}!`);
      setJogadorSelecionado(null);
      loadData(); // Atualiza a lista de negociações
    } catch (e: unknown) {
      console.error(e);
      toast.error("Erro ao enviar proposta.");
    } finally {
      setEnviandoProposta(false);
    }
  };

  const apagarNegociacao = async (id: number) => {
    try {
      await mercadoService.apagarNegociacao(id);
      loadData();
      toast.success("Mensagem apagada.");
    } catch (e: unknown) {
      console.error(e);
      toast.error("Erro ao apagar log.");
    }
  };

  if (isClubeLoading || isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-neutral-400 animate-pulse font-medium">Buscando jogadores no mercado global...</p>
      </div>
    );
  }

  const jogadoresFiltrados = jogadores.filter(j => {
    const matchBusca = j.nome.toLowerCase().includes(busca.toLowerCase()) || j.posicao.toLowerCase().includes(busca.toLowerCase());
    const matchBase = apenasBase ? j.is_base : !j.is_base;
    return matchBusca && matchBase;
  });

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full pb-20 custom-scrollbar relative">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <ArrowRightLeft className="w-8 h-8 text-blue-500" />
            Central de Transferências
          </h1>
          <p className="text-neutral-400 mt-1">
            Contrate jogadores para o seu elenco e acompanhe o andamento das negociações.
          </p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-lg text-right">
          <p className="text-xs text-neutral-500 uppercase font-bold tracking-wider mb-1">Saldo do Clube</p>
          <p className={`font-bold text-lg ${clube?.saldo_caixa && clube.saldo_caixa > 0 ? 'text-emerald-400' : 'text-red-500'}`}>
            {formatCurrency(clube?.saldo_caixa || 0)}
          </p>
        </div>
      </div>

      {/* TABS */}
      <div className="flex space-x-1 bg-neutral-900/50 p-1 rounded-lg border border-neutral-800 w-full max-w-md">
        <button
          onClick={() => setAbaAtiva("mercado")}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${abaAtiva === "mercado" ? "bg-neutral-800 text-white shadow-sm" : "text-neutral-400 hover:text-white"}`}
        >
          Mercado Global
        </button>
        <button
          onClick={() => setAbaAtiva("negociacoes")}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-2 ${abaAtiva === "negociacoes" ? "bg-neutral-800 text-white shadow-sm" : "text-neutral-400 hover:text-white"}`}
        >
          Minhas Propostas
          {negociacoes.length > 0 && (
            <span className="bg-blue-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{negociacoes.length}</span>
          )}
        </button>
      </div>

      {/* ABA MERCADO */}
      {abaAtiva === "mercado" && (
        <Card className="bg-neutral-900 border-neutral-800">
          <CardHeader>
            <CardTitle>Jogadores Disponíveis</CardTitle>
            <CardDescription>Estes jogadores pertencem a outros clubes ou estão sem contrato.</CardDescription>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <Input 
                    placeholder="Buscar por nome ou posição (ex: PL)..." 
                    className="pl-9 bg-neutral-950 border-neutral-800"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                  />
                </div>
                <Button
                  variant={apenasBase ? "default" : "outline"}
                  onClick={() => setApenasBase(!apenasBase)}
                  className={apenasBase ? "bg-emerald-600 hover:bg-emerald-500" : "border-neutral-700 text-neutral-400"}
                >
                  Sub-20 (Base)
                </Button>
              </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-neutral-800 overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase bg-neutral-950 text-neutral-400">
                  <tr>
                    <th className="px-4 py-3">Nome</th>
                    <th className="px-4 py-3">Pos</th>
                    <th className="px-4 py-3 text-center">Idade</th>
                    <th className="px-4 py-3 text-center">OVR Estimado</th>
                    <th className="px-4 py-3">Passe / Salário</th>
                    <th className="px-4 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800">
                  {jogadoresFiltrados.map((j) => (
                    <tr key={j.id} className="hover:bg-neutral-800/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-white">{j.nome}</td>
                      <td className="px-4 py-3">
                        <span className="bg-neutral-800 px-2 py-1 rounded text-xs font-bold text-neutral-300 border border-neutral-700">
                          {j.posicao}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-neutral-400">{j.idade}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-bold text-yellow-500">{calculateOVR(j)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-emerald-400 font-bold">{formatCurrency(j.valor_mercado)}</div>
                        <div className="text-xs text-neutral-500">{formatCurrency(j.salario_semanal)}/sem</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button 
                          onClick={() => handleAbrirProposta(j)}
                          variant="secondary" 
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-500 text-white border-0"
                        >
                          Contratar
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {jogadoresFiltrados.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                        Nenhum jogador encontrado com os filtros atuais.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ABA NEGOCIAÇÕES */}
      {abaAtiva === "negociacoes" && (
        <div className="space-y-4">
          {negociacoes.length === 0 ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-8 text-center">
              <UserCheck className="w-12 h-12 text-neutral-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white mb-1">Nenhuma negociação em andamento</h3>
              <p className="text-neutral-400 text-sm">As propostas que você enviar aparecerão aqui.</p>
            </div>
          ) : (
            negociacoes.map((n) => (
              <Card key={n.id} className="bg-neutral-900 border-neutral-800">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {n.status === 'concluida' && <CheckCircle2 className="w-8 h-8 text-emerald-500" />}
                    {n.status === 'recusada' && <XCircle className="w-8 h-8 text-red-500" />}
                    {(n.status === 'aguardando_clube' || n.status === 'aguardando_jogador' || n.status === 'aceita') && (
                      <Clock className="w-8 h-8 text-yellow-500" />
                    )}
                    
                    <div>
                      <h4 className="font-bold text-white">{n.jogador?.nome}</h4>
                      <p className="text-xs text-neutral-400 mt-1">
                        Proposta: {formatCurrency(n.valor_transferencia)} | Salário Oferecido: {formatCurrency(n.salario_oferecido)}/sem
                      </p>
                      
                      <div className="mt-2 text-sm">
                        {n.status === 'aguardando_clube' && <span className="text-yellow-400">Aguardando resposta do clube ({n.clube_vendedor ? n.clube_vendedor.nome : 'Agente Livre'})... Resposta no dia {new Date(n.data_resposta).toLocaleDateString()}</span>}
                        {n.status === 'aguardando_jogador' && <span className="text-yellow-400">Clube aceitou! Aguardando decisão do jogador... Resposta no dia {new Date(n.data_resposta).toLocaleDateString()}</span>}
                        {n.status === 'recusada' && <span className="text-red-400 font-medium">Recusada: {n.mensagem_log}</span>}
                        {n.status === 'concluida' && <span className="text-emerald-400 font-medium">{n.mensagem_log}</span>}
                      </div>
                    </div>
                  </div>
                  
                  {(n.status === 'recusada' || n.status === 'concluida') && (
                    <Button variant="ghost" size="sm" onClick={() => apagarNegociacao(n.id)} className="text-neutral-500 hover:text-white">
                      Dispensar
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* MODAL DE PROPOSTA (Simple Overlay) */}
      {jogadorSelecionado && (
        <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <Card className="w-full max-w-md bg-neutral-900 border-neutral-700 shadow-2xl">
            <CardHeader>
              <CardTitle>Contratar {jogadorSelecionado.nome}</CardTitle>
              <CardDescription>OVR: {calculateOVR(jogadorSelecionado)} | Idade: {jogadorSelecionado.idade}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-sm font-medium text-neutral-300">Valor do Passe (Pago ao Clube)</label>
                <p className="text-xs text-neutral-500 mb-2">Valor de mercado avaliado: {formatCurrency(jogadorSelecionado.valor_mercado)}</p>
                <Input 
                  type="number"
                  value={propostaPasse}
                  onChange={(e) => setPropostaPasse(e.target.value)}
                  className="bg-neutral-950 border-neutral-700"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-neutral-300">Salário Semanal (Pago ao Jogador)</label>
                <p className="text-xs text-neutral-500 mb-2">Salário atual: {formatCurrency(jogadorSelecionado.salario_semanal)}/sem</p>
                <Input 
                  type="number"
                  value={propostaSalario}
                  onChange={(e) => setPropostaSalario(e.target.value)}
                  className="bg-neutral-950 border-neutral-700"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
                <Button variant="ghost" onClick={() => setJogadorSelecionado(null)} disabled={enviandoProposta}>
                  Cancelar
                </Button>
                <Button onClick={handleEnviarProposta} disabled={enviandoProposta} className="bg-blue-600 hover:bg-blue-500">
                  {enviandoProposta ? "Enviando..." : "Enviar Proposta"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
