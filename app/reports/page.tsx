"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Download,
  FileText,
  FileSpreadsheet,
  FileJson,
} from "lucide-react";
import { PageHeader, Card } from "@/components/ui/primitives";
import { BarChart } from "@/components/charts/bar-chart";
import { LoadingState, ErrorState } from "@/components/ui/async-state";
import { useApp } from "@/components/providers";
import { fetchMonthlyTotals } from "@/lib/chart-data";
import { formatCurrency, getErrorMessage } from "@/lib/utils";

const periods = [
  "This Month",
  "Last Month",
  "This Quarter",
  "This Year",
  "Custom",
];
const formats = [
  { id: "pdf", label: "PDF", icon: FileText },
  { id: "csv", label: "CSV", icon: FileSpreadsheet },
  { id: "json", label: "JSON", icon: FileJson },
];

export default function ReportsPage() {
  const { settings } = useApp();
  const [monthly, setMonthly] = useState<{ month: string; amount: number }[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState(periods[0]);
  const [format, setFormat] = useState("pdf");

  const year = new Date().getFullYear();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMonthlyTotals(year);
      setMonthly(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [year]);

  useEffect(() => {
    load();
  }, [load]);

  const total = monthly.reduce((s, m) => s + m.amount, 0);

  if (loading) return <LoadingState label="Loading reports…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Generate and export detailed spending reports."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <h3 className="font-semibold">Generate Report</h3>
          <p className="text-sm text-muted">Choose a period and format</p>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium">Period</label>
            <div className="grid grid-cols-2 gap-2">
              {periods.map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    period === p
                      ? "border-transparent bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/30"
                      : "border-border text-muted hover:bg-border/50"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium">Format</label>
            <div className="grid grid-cols-3 gap-2">
              {formats.map((f) => {
                const FIcon = f.icon;
                return (
                  <button
                    key={f.id}
                    onClick={() => setFormat(f.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-medium transition ${
                      format === f.id
                        ? "border-transparent ring-2 ring-[var(--ring)]"
                        : "border-border text-muted hover:bg-border/50"
                    }`}
                  >
                    <FIcon className="h-5 w-5" />
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50">
            <Download className="h-4 w-4" />
            Generate {format.toUpperCase()}
          </button>
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Report Preview</h3>
              <p className="text-sm text-muted">
                {period} · {year} spending overview
              </p>
            </div>
            <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-500">
              {formatCurrency(total, settings.currency)}
            </span>
          </div>
          <BarChart
            height={260}
            from="#8b5cf6"
            to="#ec4899"
            data={monthly.map((m) => ({
              label: m.month,
              value: m.amount,
            }))}
          />
        </Card>
      </div>

      <Card className="!p-0">
        <div className="flex items-center justify-between px-5 py-4">
          <h3 className="font-semibold">Export from API</h3>
          <span className="text-sm text-muted">Live data</span>
        </div>
        <div className="border-t border-border px-5 py-4 text-sm text-muted">
          <p>
            Report preview uses monthly totals from{" "}
            <code className="rounded bg-border/60 px-1.5 py-0.5 text-xs">
              GET /expenses/filter/month
            </code>
            . Full export generation can be wired to your backend export
            endpoints when available.
          </p>
        </div>
      </Card>
    </div>
  );
}
