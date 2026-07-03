"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Ship, Truck, Building2, Wallet, Anchor } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "İdarə paneli", icon: LayoutDashboard },
  { href: "/reysler", label: "Reyslər", icon: Ship },
  { href: "/novbe", label: "Tır Növbəsi", icon: Truck },
  { href: "/firmalar", label: "Firmalar", icon: Building2 },
  { href: "/odenisler", label: "Ödənişlər", icon: Wallet },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#0A2E4D] text-slate-100 h-screen flex flex-col shrink-0">
      <div className="h-16 flex items-center px-6 border-b border-white/10">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1B98D5] mr-3">
          <Anchor className="w-5 h-5 text-white" />
        </div>
        <div className="leading-tight">
          <div className="text-lg font-bold tracking-wide">ASCO</div>
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Daşıma Sistemi</div>
        </div>
      </div>

      <nav className="flex-1 py-6 px-4 space-y-1.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-[#1B98D5] text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5 mr-3 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 text-xs text-slate-500">
        © 2026 ASCO — Xəzər Dəniz Gəmiçiliyi
      </div>
    </aside>
  );
}
