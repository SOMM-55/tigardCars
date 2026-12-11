"use client";

import { useState } from "react";
import { formatDateUTC, formatPrice } from "@/lib/utils";
import { DEAL_STAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface DealRow {
  id: string;
  customerName: string;
  customerPhone: string;
  vehicle: string;
  amount: number;
  stage: string;
  note: string;
  createdAt: string;
}

export function DealsTable({ rows }: { rows: DealRow[] }) {
  const [items, setItems] = useState(rows);
  const [filter, setFilter] = useState("ALL");
  const [error, setError] = useState("");

  const filtered =
    filter === "ALL" ? items : items.filter((item) => item.stage === filter);
  const countFor = (stage: string) =>
    stage === "ALL"
      ? items.length
      : items.filter((item) => item.stage === stage).length;
  const pipeline = items
    .filter((item) => ["PENDING", "APPROVED", "CONTRACT"].includes(item.stage))
    .reduce((sum, item) => sum + item.amount, 0);

  const updateStage = async (id: string, stage: string) => {
    const previous = items;
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, stage } : item))
    );
    setError("");
    try {
      const response = await fetch(`/api/admin/deals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage }),
      });
      if (!response.ok) {
        setItems(previous);
        setError("Failed to update the deal stage. Please try again.");
      }
    } catch {
      setItems(previous);
      setError("Network error. Please try again.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["ALL", ...DEAL_STAGES].map((stage) => (
          <button
            key={stage}
            type="button"
            onClick={() => setFilter(stage)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors",
              filter === stage
                ? "border-fg bg-fg text-ink"
                : "border-fg/25 text-fg/60 hover:border-fg/50 hover:text-fg"
            )}
          >
            {stage === "ALL" ? `All (${countFor(stage)})` : `${stage} (${countFor(stage)})`}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500 dark:text-rose-300">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-lg border border-line bg-raised">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-fg/55">
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Vehicle</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Stage</th>
                <th className="px-5 py-3 font-semibold">Note</th>
                <th className="px-5 py-3 font-semibold">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-fg/[0.04]">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-fg">{row.customerName}</p>
                    <p dir="ltr" className="text-xs text-fg/55">
                      {row.customerPhone}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-fg/75">{row.vehicle}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-medium text-fg/80">
                    {formatPrice(row.amount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={row.stage}
                      onChange={(event) => updateStage(row.id, event.target.value)}
                      aria-label={`Stage for ${row.customerName}`}
                      className="rounded-md border border-line bg-raised px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-fg/75 shadow-sm outline-none transition-colors focus:border-fg"
                    >
                      {DEAL_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="max-w-[16rem] px-5 py-3.5">
                    <p className="truncate text-fg/55" title={row.note || undefined}>
                      {row.note || "—"}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-fg/55">
                    {formatDateUTC(row.createdAt)}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-fg/55">
                    No deals in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-fg/45">
        Total: {items.length} deal{items.length === 1 ? "" : "s"} · open pipeline{" "}
        {formatPrice(pipeline)}.
      </p>
    </div>
  );
}
