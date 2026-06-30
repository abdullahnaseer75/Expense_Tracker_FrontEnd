"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, X, LogOut } from "lucide-react";
import { navItems } from "./nav-items";
import { cn } from "@/lib/utils";

export function Sidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col p-4 transition-transform duration-300 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="glass flex h-full flex-col rounded-3xl p-5 shadow-card">
          {/* Brand */}
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-base font-bold leading-tight">Expense Tracker</p>
                <p className="text-xs text-muted">Personal Finance</p>
              </div>
            </Link>
            <button
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-border lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Nav */}
          <nav className="mt-8 flex flex-1 flex-col gap-1.5">
            <p className="px-3 pb-2 text-[0.7rem] font-semibold uppercase tracking-wider text-muted-2">
              Menu
            </p>
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const ItemIcon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all",
                    active
                      ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/30"
                      : "text-muted hover:bg-border/60 hover:text-foreground"
                  )}
                >
                  <ItemIcon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-transform group-hover:scale-110",
                      active ? "text-white" : ""
                    )}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Upgrade card */}
          <div className="mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 p-4 text-white shadow-lg shadow-violet-500/30">
            <p className="text-sm font-semibold">Go Premium</p>
            <p className="mt-1 text-xs text-white/80">
              Unlock advanced analytics & unlimited reports.
            </p>
            <button className="mt-3 w-full rounded-xl bg-white/20 py-2 text-xs font-semibold backdrop-blur transition hover:bg-white/30">
              Upgrade now
            </button>
          </div>

          <button className="mt-3 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-border/60 hover:text-foreground">
            <LogOut className="h-5 w-5" />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
