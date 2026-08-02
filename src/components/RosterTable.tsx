"use client";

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

interface RosterTableProps {
  jogadores: Jogador[];
}

export function RosterTable({ jogadores }: RosterTableProps) {
  return (
    <div className="rounded-md border border-neutral-800">
      <Table>
        <TableHeader>
          <TableRow className="bg-neutral-900 hover:bg-neutral-900 border-neutral-800">
            <TableHead className="w-12.5">Pos</TableHead>
            <TableHead>Nome</TableHead>
            <TableHead className="text-center">Idade</TableHead>
            <TableHead className="text-center">FF</TableHead>
            <TableHead className="text-right">Salário</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {jogadores.map((jogador) => (
            <TableRow key={jogador.id} className="border-neutral-800 hover:bg-neutral-800/50">
              <TableCell className="font-medium text-neutral-400">{jogador.posicao}</TableCell>
              <TableCell className="font-semibold text-neutral-200">{jogador.nome}</TableCell>
              <TableCell className="text-center text-neutral-400">{jogador.idade}</TableCell>
              <TableCell className="text-center">
                <FormaFisicaBadge formaFisica={jogador.forma_fisica} />
              </TableCell>
              <TableCell className="text-right text-neutral-400">
                € {jogador.salario_semanal.toLocaleString("pt-BR")}/sem
              </TableCell>
            </TableRow>
          ))}
          {jogadores.length === 0 && (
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
