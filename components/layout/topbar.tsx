"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Menu, Search, ChevronDown } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { useApp } from "../providers";
import { cn } from "@/lib/utils";

const notifications = [
  { id: 1, title: "Budget alert", body: "You've used 82% of your Food budget.", time: "2m ago", unread: true },
  { id: 2, title: "Payment received", body: "Salary credited to your account.", time: "1h ago", unread: true },
  { id: 3, title: "Weekly report ready", body: "Your spending summary is available.", time: "3h ago", unread: false },
];

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { settings } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node))
        setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node))
        setProfileOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const initials = settings.profile.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

  return (
    <header className="sticky top-0 z-30 px-4 pt-4 lg:px-8">
      <div className="glass flex h-16 items-center gap-3 rounded-2xl px-3 shadow-soft sm:px-4">
        <button
          onClick={onMenu}
          className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-border lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search */}
        <div className="relative hidden flex-1 sm:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
          <input
            type="text"
            placeholder="Search transactions, categories..."
            className="h-10 w-full max-w-md rounded-xl border border-border bg-surface/50 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-2 outline-none transition focus:border-transparent focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>

        <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
          <ThemeToggle />

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface/60 text-muted transition hover:text-foreground hover:shadow-soft"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[var(--surface)]" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <p className="text-sm font-semibold">Notifications</p>
                  <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-xs font-medium text-indigo-500">
                    2 new
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="flex gap-3 border-b border-border px-4 py-3 transition hover:bg-border/40 last:border-0"
                    >
                      <span
                        className={cn(
                          "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                          n.unread ? "bg-indigo-500" : "bg-transparent"
                        )}
                      />
                      <div>
                        <p className="text-sm font-medium">{n.title}</p>
                        <p className="text-xs text-muted">{n.body}</p>
                        <p className="mt-1 text-[0.7rem] text-muted-2">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full py-2.5 text-center text-xs font-semibold text-indigo-500 transition hover:bg-border/40">
                  View all notifications
                </button>
              </div>
            )}
          </div>

          {/* Profile */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setProfileOpen((o) => !o)}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface/60 p-1 pr-2 transition hover:shadow-soft"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white">
                {initials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-semibold leading-tight">
                  {settings.profile.name}
                </span>
                <span className="block text-[0.7rem] text-muted">Premium</span>
              </span>
              <ChevronDown className="hidden h-4 w-4 text-muted sm:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
                <div className="border-b border-border px-4 py-3">
                  <p className="text-sm font-semibold">{settings.profile.name}</p>
                  <p className="text-xs text-muted">{settings.profile.email}</p>
                </div>
                <div className="p-1.5">
                  {["My Profile", "Billing", "Preferences", "Help & Support"].map(
                    (item) => (
                      <button
                        key={item}
                        className="w-full rounded-xl px-3 py-2 text-left text-sm text-muted transition hover:bg-border/50 hover:text-foreground"
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
