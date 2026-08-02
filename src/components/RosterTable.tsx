"use client";

import { useState } from "react";
import { Jogador } from "@/types/game";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FormaFisicaBadge } from "./FormaFisicaBadge";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

interface RosterTableProps {
  jogadores: Jogador[];
}

type SortField = "posicao" | "nome" | "idade" | "forma_fisica" | "salario_semanal";
type SortDirection = "asc" | "desc";

export function RosterTable({ jogadores }: RosterTableProps) {
  const [sortField, setSortField] = useState<SortField>("forma_fisica");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ChevronsUpDown className="ml-1 h-3 w-3 inline-block opacity-50" />;
    return sortDirection === "asc" ? (
      <ArrowUp className="ml-1 h-3 w-3 inline-block text-emerald-500" />
    ) : (
      <ArrowDown className="ml-1 h-3 w-3 inline-block text-emerald-500" />
    );
  };

  const sortedJogadores = [...jogadores].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];

    if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
    if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <div className="rounded-md border border-neutral-800">
      <Table>
        <TableHeader>
          <TableRow className="bg-neutral-900 hover:bg-neutral-900 border-neutral-800">
            <TableHead 
              className="w-24 cursor-pointer hover:text-neutral-200 select-none"
              onClick={() => handleSort("posicao")}
            >
              Pos {getSortIcon("posicao")}
            </TableHead>
            <TableHead 
              className="cursor-pointer hover:text-neutral-200 select-none"
              onClick={() => handleSort("nome")}
            >
              Nome {getSortIcon("nome")}
            </TableHead>
            <TableHead 
              className="text-center cursor-pointer hover:text-neutral-200 select-none"
              onClick={() => handleSort("idade")}
            >
              Idade {getSortIcon("idade")}
            </TableHead>
            <TableHead 
              className="text-center cursor-pointer hover:text-neutral-200 select-none"
              onClick={() => handleSort("forma_fisica")}
            >
              FF {getSortIcon("forma_fisica")}
            </TableHead>
            <TableHead 
              className="text-right cursor-pointer hover:text-neutral-200 select-none"
              onClick={() => handleSort("salario_semanal")}
            >
              Salário {getSortIcon("salario_semanal")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedJogadores.map((jogador) => (
            <TableRow key={jogador.id} className="border-neutral-800 hover:bg-neutral-800/50">
              <TableCell className="font-medium text-neutral-400">{jogador.posicao}</TableCell>
              <TableCell className="font-semibold text-neutral-200">{jogador.nome}</TableCell>
              <TableCell className="text-center text-neutral-400">{jogador.idade}</TableCell>
              <TableCell className="text-center">
                <FormaFisicaBadge formaFisica={jogador.forma_fisica} />
              </TableCell>
              <TableCell className="text-right text-neutral-400 font-mono">
                € {jogador.salario_semanal.toLocaleString("pt-BR")}/sem
              </TableCell>
            </TableRow>
          ))}
          {sortedJogadores.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-neutral-500">
                Nenhum jogador encontrado.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
