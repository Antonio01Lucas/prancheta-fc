"use client";

import { useEffect, useState } from "react";
import { staffService } from "@/services/staffService";
import { useClube } from "@/hooks/useClube";
import { StaffMember } from "@/types/game";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, HeartPulse, Search, LogOut, ArrowRightLeft } from "lucide-react";
import { formatCurrency } from "@/lib/utils/playerUtils";

export default function StaffPage() {
  const { data: clube, isLoading: isClubeLoading } = useClube();
  
  const [meuStaff, setMeuStaff] = useState<StaffMember[]>([]);
  const [mercado, setMercado] = useState<StaffMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [saldo, setSaldo] = useState(0);

  const loadData = async () => {
    if (!clube) return;
    
    try {
      const [staffData, mercadoData] = await Promise.all([
        staffService.buscarMeuStaff(clube.id),
        staffService.buscarMercadoStaff()
      ]);
      setMeuStaff(staffData);
      setMercado(mercadoData);
      setSaldo(clube.saldo_caixa || 0);
    } catch {
      toast.error("Erro ao carregar dados do staff.");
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

  const handleContratar = async (staffId: number, cargo: string, salario: number) => {
    if (!clube) return;

    if (saldo < salario) {
      toast.error("Saldo insuficiente para cobrir o primeiro salário do profissional.");
      return;
    }

    if (!window.confirm(`Deseja contratar este profissional? O ocupante atual do cargo será demitido sem justa causa.`)) return;

    const toastId = toast.loading("Assinando contrato...");
    try {
      await staffService.contratarStaff(staffId, clube.id, cargo);
      toast.success("Profissional contratado com sucesso!", { id: toastId });
      loadData();
    } catch {
      toast.error("Erro ao assinar o contrato.", { id: toastId });
    }
  };

  const handleDemitir = async (staffId: number, nome: string) => {
    if (!window.confirm(`Tem certeza que deseja demitir ${nome}? O clube ficará sem este cargo até contratar outro.`)) return;

    const toastId = toast.loading("Rescindindo contrato...");
    try {
      await staffService.demitirStaff(staffId);
      toast.success("Profissional desligado do clube.", { id: toastId });
      loadData();
    } catch {
      toast.error("Erro ao rescindir contrato.", { id: toastId });
    }
  };

  const getCargoLabel = (cargo: string) => {
    if (cargo === 'auxiliar') return "Auxiliar Técnico";
    if (cargo === 'medico') return "Médico Chefe";
    if (cargo === 'olheiro') return "Olheiro Chefe";
    return cargo;
  };

  const getCargoIcon = (cargo: string) => {
    if (cargo === 'auxiliar') return <Briefcase className="w-5 h-5 text-indigo-400" />;
    if (cargo === 'medico') return <HeartPulse className="w-5 h-5 text-red-400" />;
    if (cargo === 'olheiro') return <Search className="w-5 h-5 text-emerald-400" />;
    return <Briefcase className="w-5 h-5" />;
  };

  const getCargoDescription = (cargo: string) => {
    if (cargo === 'auxiliar') return "Aumenta a Força de Ataque e Defesa em campo.";
    if (cargo === 'medico') return "Acelera a recuperação de energia diária.";
    if (cargo === 'olheiro') return "Traz melhores jogadores para a Base no fim do ano.";
    return "";
  };

  const renderCargoSlot = (cargoId: 'auxiliar' | 'medico' | 'olheiro') => {
    const occupant = meuStaff.find(s => s.cargo === cargoId);

    return (
      <Card key={cargoId} className="bg-neutral-900 border-neutral-800 shadow-md">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 border-b border-neutral-800 pb-4 mb-4">
            <div className="p-3 bg-neutral-950 rounded-full border border-neutral-800">
              {getCargoIcon(cargoId)}
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">{getCargoLabel(cargoId)}</h3>
              <p className="text-xs text-neutral-400">{getCargoDescription(cargoId)}</p>
            </div>
          </div>

          {occupant ? (
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-white text-lg">{occupant.nome}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 bg-neutral-800 rounded text-xs font-bold text-emerald-400 border border-neutral-700">
                    Nível {occupant.nivel}
                  </span>
                  <span className="text-sm text-neutral-400">
                    {formatCurrency(occupant.salario_semanal)}/sem
                  </span>
                </div>
              </div>
              <button 
                onClick={() => handleDemitir(occupant.id, occupant.nome)}
                className="text-red-400 hover:text-red-300 p-2 rounded hover:bg-red-400/10 transition-colors"
                title="Demitir"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex justify-between items-center bg-black/40 p-3 rounded border border-neutral-800/50 border-dashed">
              <span className="text-neutral-500 italic">Vaga em Aberto</span>
              <span className="text-xs font-medium text-neutral-600 bg-neutral-900 px-2 py-1 rounded">Vazio</span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (isClubeLoading || isLoading) {
    return <div className="flex h-full items-center justify-center"><p className="animate-pulse text-neutral-400">Analisando currículos...</p></div>;
  }

  return (
    <div className="p-6 md:p-8 w-full max-w-7xl mx-auto h-full overflow-y-auto custom-scrollbar">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-800 pb-6 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-indigo-500" />
            Comissão Técnica
          </h1>
          <p className="text-neutral-400 mt-1">
            Contrate os melhores profissionais para turbinar as áreas específicas do clube.
          </p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-lg text-right">
          <p className="text-xs text-neutral-500 uppercase font-bold tracking-wider mb-1">Saldo do Clube</p>
          <p className="font-mono text-lg font-bold text-emerald-400">{formatCurrency(saldo)}</p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">Meus Profissionais</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {renderCargoSlot('auxiliar')}
          {renderCargoSlot('medico')}
          {renderCargoSlot('olheiro')}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Search className="w-5 h-5 text-neutral-400" />
          Mercado de Profissionais Livres
        </h2>
        
        <div className="overflow-x-auto rounded-lg border border-neutral-800 shadow-xl bg-neutral-900/50 backdrop-blur-sm">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-neutral-400 uppercase bg-black/60 border-b border-neutral-800">
              <tr>
                <th className="px-4 py-4 font-medium tracking-wider">Profissional</th>
                <th className="px-4 py-4 font-medium tracking-wider">Especialidade</th>
                <th className="px-4 py-4 font-medium tracking-wider text-center">Nível (1-20)</th>
                <th className="px-4 py-4 font-medium tracking-wider">Salário Sugerido</th>
                <th className="px-4 py-4 font-medium tracking-wider text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50">
              {mercado.map((staff) => (
                <tr key={staff.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-4 py-3 font-medium text-white">{staff.nome}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-neutral-300">
                      {getCargoIcon(staff.cargo)}
                      {getCargoLabel(staff.cargo)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold px-2 py-1 rounded text-xs border ${staff.nivel >= 15 ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' : staff.nivel >= 10 ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' : 'text-neutral-400 bg-neutral-800 border-neutral-700'}`}>
                      Nível {staff.nivel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-400">
                    {formatCurrency(staff.salario_semanal)}/sem
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleContratar(staff.id, staff.cargo, staff.salario_semanal)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded transition-colors shadow-sm"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      Assinar Contrato
                    </button>
                  </td>
                </tr>
              ))}
              
              {mercado.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-neutral-500">
                    Nenhum profissional disponível no mercado no momento.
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
