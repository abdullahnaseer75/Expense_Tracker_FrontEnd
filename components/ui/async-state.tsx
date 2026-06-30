"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingState({
  label = "Loading…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-20 text-muted",
        className
      )}
    >
      <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-rose-500/20 bg-rose-500/5 px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/10 text-rose-500">
        <AlertCircle className="h-6 w-6" />
      </span>
      <div>
        <p className="font-semibold text-foreground">Unable to load data</p>
        <p className="mt-1 text-sm text-muted">{message}</p>
        <p className="mt-2 text-xs text-muted-2">
          Make sure the API is running at{" "}
          {process.env.NEXT_PUBLIC_API_URL ?? "/api-backend"} (proxied to
          127.0.0.1:8000).
        </p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30"
        >
          Try again
        </button>
      )}
    </div>
  );
}
