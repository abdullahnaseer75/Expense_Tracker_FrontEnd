"use client";

import { useState } from "react";
import { User, Globe, Bell, Palette, DollarSign, Check, Moon, Sun } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/primitives";
import { useApp } from "@/components/providers";
import { cn, currencySymbols } from "@/lib/utils";

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors",
        checked ? "bg-gradient-to-r from-indigo-500 to-violet-500" : "bg-border-strong"
      )}
      role="switch"
      aria-checked={checked}
    >
      <span
        className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-[1.375rem]" : "translate-x-0.5"
        )}
      />
    </button>
  );
}

const currencies = Object.keys(currencySymbols);
const languages = ["English", "Spanish", "French", "German", "Portuguese", "Japanese"];

const fieldClass =
  "w-full rounded-xl border border-border bg-surface-2/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-[var(--ring)]";

export default function SettingsPage() {
  const { settings, updateSettings, theme, setTheme } = useApp();
  const [profile, setProfile] = useState(settings.profile);
  const [saved, setSaved] = useState(false);

  function saveProfile() {
    updateSettings({ profile });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  const notifLabels: { key: keyof typeof settings.notifications; label: string; desc: string }[] = [
    { key: "email", label: "Email notifications", desc: "Receive updates via email" },
    { key: "push", label: "Push notifications", desc: "Get real-time alerts on your device" },
    { key: "weeklyReport", label: "Weekly report", desc: "A summary of your spending every week" },
    { key: "budgetAlerts", label: "Budget alerts", desc: "Notify me when nearing budget limits" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your account, preferences and notifications."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Profile */}
        <Card className="lg:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-indigo-500">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold">Profile Information</h3>
              <p className="text-sm text-muted">Update your personal details</p>
            </div>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-2xl font-bold text-white shadow-lg shadow-indigo-500/30">
              {profile.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
            </span>
            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Full name</label>
                <input
                  className={fieldClass}
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Email</label>
                <input
                  className={fieldClass}
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              onClick={saveProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50"
            >
              <Check className="h-4 w-4" />
              {saved ? "Saved!" : "Save Changes"}
            </button>
          </div>
        </Card>

        {/* Appearance */}
        <Card>
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-rose-500/15 to-pink-500/15 text-rose-500">
              <Palette className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold">Appearance</h3>
              <p className="text-sm text-muted">Customize your theme</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {([
              { id: "light", label: "Light", icon: Sun },
              { id: "dark", label: "Dark", icon: Moon },
            ] as const).map((opt) => {
              const OptIcon = opt.icon;
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setTheme(opt.id)}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-xl border px-4 py-4 text-sm font-medium transition",
                    active
                      ? "border-transparent ring-2 ring-[var(--ring)]"
                      : "border-border text-muted hover:bg-border/50"
                  )}
                >
                  <OptIcon className="h-5 w-5" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Currency & Language */}
        <Card>
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-500">
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold">Regional</h3>
              <p className="text-sm text-muted">Currency and language</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
                <DollarSign className="h-4 w-4 text-muted" />
                Currency
              </label>
              <select
                className={fieldClass}
                value={settings.currency}
                onChange={(e) => updateSettings({ currency: e.target.value })}
              >
                {currencies.map((c) => (
                  <option key={c} value={c}>
                    {currencySymbols[c]} — {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Language</label>
              <select
                className={fieldClass}
                value={settings.language}
                onChange={(e) => updateSettings({ language: e.target.value })}
              >
                {languages.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Notifications */}
        <Card className="lg:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-500">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-semibold">Notification Preferences</h3>
              <p className="text-sm text-muted">Choose what you want to hear about</p>
            </div>
          </div>
          <div className="divide-y divide-border">
            {notifLabels.map((n) => (
              <div
                key={n.key}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-medium">{n.label}</p>
                  <p className="text-xs text-muted">{n.desc}</p>
                </div>
                <Toggle
                  checked={settings.notifications[n.key]}
                  onChange={(v) =>
                    updateSettings({
                      notifications: { ...settings.notifications, [n.key]: v },
                    })
                  }
                />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
