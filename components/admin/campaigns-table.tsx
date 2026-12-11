"use client";

import { useState } from "react";
import { formatDateUTC, formatPrice } from "@/lib/utils";
import { CAMPAIGN_STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface CampaignRow {
  id: string;
  name: string;
  channel: string;
  budget: number;
  impressions: number;
  clicks: number;
  leads: number;
  status: string;
  createdAt: string;
}

export function CampaignsTable({ rows }: { rows: CampaignRow[] }) {
  const [items, setItems] = useState(rows);
  const [error, setError] = useState("");

  const updateStatus = async (id: string, status: string) => {
    const previous = items;
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item))
    );
    setError("");
    try {
      const response = await fetch(`/api/admin/campaigns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        setItems(previous);
        setError("Failed to update the campaign status. Please try again.");
      }
    } catch {
      setItems(previous);
      setError("Network error. Please try again.");
    }
  };

  const totalBudget = items.reduce((sum, item) => sum + item.budget, 0);
  const totalLeads = items.reduce((sum, item) => sum + item.leads, 0);
  const totalClicks = items.reduce((sum, item) => sum + item.clicks, 0);

  return (
    <div className="space-y-4">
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
                <th className="px-5 py-3 font-semibold">Campaign</th>
                <th className="px-5 py-3 font-semibold">Channel</th>
                <th className="px-5 py-3 font-semibold">Budget</th>
                <th className="px-5 py-3 font-semibold">Impressions</th>
                <th className="px-5 py-3 font-semibold">Clicks</th>
                <th className="px-5 py-3 font-semibold">CTR</th>
                <th className="px-5 py-3 font-semibold">Leads</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((row) => {
                const ctr =
                  row.impressions > 0
                    ? ((row.clicks / row.impressions) * 100).toFixed(1)
                    : "0.0";
                return (
                  <tr key={row.id} className="hover:bg-fg/[0.04]">
                    <td className="px-5 py-3.5 font-medium text-fg">{row.name}</td>
                    <td className="px-5 py-3.5 text-fg/75">{row.channel}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-fg/75">
                      {formatPrice(row.budget)}
                    </td>
                    <td className="px-5 py-3.5 text-fg/75">
                      {row.impressions.toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-3.5 text-fg/75">
                      {row.clicks.toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-3.5 text-fg/75">{ctr}%</td>
                    <td className="px-5 py-3.5 text-fg/75">{row.leads}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={row.status}
                        onChange={(event) => updateStatus(row.id, event.target.value)}
                        aria-label={`Status for ${row.name}`}
                        className={cn(
                          "rounded-md border border-line bg-raised px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-fg/75 shadow-sm outline-none transition-colors focus:border-fg"
                        )}
                      >
                        {CAMPAIGN_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-fg/55">
                      {formatDateUTC(row.createdAt)}
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-fg/55">
                    No campaigns yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-fg/45">
        Total budget {formatPrice(totalBudget)} · {totalLeads} leads ·{" "}
        {totalClicks.toLocaleString("en-US")} clicks.
      </p>
    </div>
  );
}
