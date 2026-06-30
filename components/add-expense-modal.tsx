"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Modal } from "./ui/modal";
import { Icon } from "./icon";
import { getCategoryMeta, SUGGESTED_CATEGORIES } from "@/lib/category-meta";
import type { ExpenseCreate } from "@/lib/types";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-border bg-surface-2/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-2 outline-none transition focus:border-transparent focus:ring-2 focus:ring-[var(--ring)]";

const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export function AddExpenseModal({
  open,
  onClose,
  categories,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  categories: string[];
  onSubmit: (data: ExpenseCreate) => Promise<void>;
}) {
  const options = [...new Set([...categories, ...SUGGESTED_CATEGORIES])].sort(
    (a, b) => a.localeCompare(b)
  );
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(options[0] ?? "Food");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && options.length > 0 && !options.includes(category)) {
      setCategory(options[0]);
    }
  }, [open, options, category]);

  function reset() {
    setTitle("");
    setAmount("");
    setCategory(options[0] ?? "Food");
    setDate(new Date().toISOString().slice(0, 10));
    setDescription("");
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !amount) return;
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        amount: parseFloat(amount),
        category,
        date,
        description: description.trim(),
      });
      reset();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save expense");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Expense"
      description="Record a new transaction to keep your budget on track."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div>
          <label className={labelClass}>Expense title</label>
          <input
            className={inputClass}
            placeholder="e.g. Grocery shopping"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Amount</label>
            <input
              className={inputClass}
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={labelClass}>Date</label>
            <input
              className={inputClass}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Category</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {options.slice(0, 8).map((cat) => {
              const m = getCategoryMeta(cat);
              const active = cat === category;
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition",
                    active
                      ? "border-transparent ring-2 ring-[var(--ring)]"
                      : "border-border hover:bg-border/40"
                  )}
                  style={
                    active ? { background: `${m.color}1a` } : undefined
                  }
                >
                  <span
                    className="grid h-8 w-8 place-items-center rounded-lg text-white"
                    style={{ background: m.color }}
                  >
                    <Icon name={m.icon} className="h-4 w-4" />
                  </span>
                  <span className="text-[0.7rem] font-medium leading-tight">
                    {cat}
                  </span>
                </button>
              );
            })}
          </div>
          {options.length > 8 && (
            <select
              className={cn(inputClass, "mt-2")}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {options.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <textarea
            className={cn(inputClass, "min-h-20 resize-none")}
            placeholder="Add a note (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-muted transition hover:bg-border/50 hover:text-foreground disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50 disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            {saving ? "Saving…" : "Save Expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
