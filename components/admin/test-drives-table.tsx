"use client";

import { useState } from "react";
import { formatDateUTC } from "@/lib/utils";
import { TEST_DRIVE_STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface TestDriveRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  vehicle: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  status: string;
  createdAt: string;
}

export function TestDrivesTable({ rows }: { rows: TestDriveRow[] }) {
  const [items, setItems] = useState(rows);
  const [filter, setFilter] = useState("ALL");
  const [error, setError] = useState("");

  const filtered =
    filter === "ALL" ? items : items.filter((item) => item.status === filter);
  const countFor = (status: string) =>
    status === "ALL"
      ? items.length
      : items.filter((item) => item.status === status).length;

  const updateStatus = async (id: string, status: string) => {
    const previous = items;
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item))
    );
    setError("");
    try {
      const response = await fetch(`/api/admin/test-drives/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        setItems(previous);
        setError("Failed to update the status. Please try again.");
      }
    } catch {
      setItems(previous);
      setError("Network error. Please try again.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["ALL", ...TEST_DRIVE_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors",
              filter === status
                ? "border-fg bg-fg text-ink"
                : "border-line text-fg/65 hover:border-fg/55 hover:text-fg"
            )}
          >
            {status === "ALL" ? `All (${countFor(status)})` : `${status} (${countFor(status)})`}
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
                <th className="px-5 py-3 font-semibold">Preferred</th>
                <th className="px-5 py-3 font-semibold">Notes</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-fg/[0.04]">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-fg">{row.fullName}</p>
                    <p className="text-xs text-fg/55">{row.email}</p>
                    <p className="text-xs text-fg/55">{row.phone}</p>
                  </td>
                  <td className="px-5 py-3.5 text-fg/75">{row.vehicle}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-fg/75">
                    {formatDateUTC(row.preferredDate)}
                    <span className="block text-xs text-fg/55">
                      {row.preferredTime}
                    </span>
                  </td>
                  <td className="max-w-[16rem] px-5 py-3.5">
                    <p
                      className="truncate text-fg/55"
                      title={row.message || undefined}
                    >
                      {row.message || "—"}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={row.status}
                      onChange={(event) => updateStatus(row.id, event.target.value)}
                      aria-label={`Status for ${row.fullName}`}
                      className="rounded-md border border-line bg-raised px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-fg/75 shadow-sm outline-none transition-colors focus:border-fg"
                    >
                      {TEST_DRIVE_STATUSES.map((status) => (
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
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-fg/55">
                    No test drives in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-fg/45">
        Total: {items.length} booking{items.length === 1 ? "" : "s"}.
      </p>
    </div>
  );
}
