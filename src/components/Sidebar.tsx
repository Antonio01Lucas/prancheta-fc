"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, ShieldHalf, Trophy, Wallet, ArrowRightLeft, Baby, Briefcase, ActivitySquare } from "lucide-react";
import clsx from "clsx";

export function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Plantel", href: "/elenco", icon: Users },
    { name: "Táticas", href: "/tatica", icon: ShieldHalf },
    { name: "Comissão Técnica", href: "/staff", icon: Briefcase },
    { name: "Infraestrutura", href: "/infraestrutura", icon: ActivitySquare },
    { name: "Campeonato", href: "/campeonato", icon: Trophy },
    { name: "Mercado", href: "/mercado", icon: ArrowRightLeft },
    { name: "Categorias de Base", href: "/base", icon: Baby },
    { name: "Finanças", href: "/financas", icon: Wallet },
  ];

  return (
    <aside className="w-64 bg-neutral-950 border-r border-neutral-800 flex flex-col h-full shrink-0">
      <div className="p-6 border-b border-neutral-800 flex items-center justify-center">
        <h2 className="text-xl font-extrabold tracking-tighter text-emerald-500">
          PRANCHETA F.C.
        </h2>
      </div>

      <nav className="flex-1 p-4 space-y-2 mt-4">
        {menuItems.map((item) => {
          // Verifica se a rota atual bate com a URL do item
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-md transition-colors font-medium text-sm",
                isActive
                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                  : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200 border border-transparent"
              )}
            >
              <Icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-neutral-800">
        <div className="text-xs text-neutral-600 text-center">
          V3 Engine - Beta
        </div>
      </div>
    </aside>
  );
}
