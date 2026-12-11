"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, statusTone } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { StarIcon } from "@/components/icons";
import { formatPrice, formatDateUTC } from "@/lib/utils";
import { categoryLabel } from "@/components/site/model-card";

export interface AdminVehicleRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  heroImage: string;
  status: string;
  featured: boolean;
  updatedAt: string;
}

export function ModelsTable({ rows }: { rows: AdminVehicleRow[] }) {
  const router = useRouter();
  const [pendingDelete, setPendingDelete] = useState<AdminVehicleRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/vehicles/${pendingDelete.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Failed to delete the model.");
        return;
      }
      setPendingDelete(null);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="overflow-hidden rounded-lg border border-line bg-raised">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-fg/55">
                <th className="px-5 py-3 font-semibold">Model</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Price</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Featured</th>
                <th className="px-5 py-3 font-semibold">Updated</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-fg/[0.04]">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-4">
                      <img
                        src={row.heroImage}
                        alt={`${row.name} thumbnail`}
                        loading="lazy"
                        className="h-10 w-16 shrink-0 rounded border border-line object-cover"
                      />
                      <div>
                        <p className="font-medium text-fg">{row.name}</p>
                        <p className="text-xs text-fg/55">/{row.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-fg/75">
                    {categoryLabel(row.category)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-fg/75">
                    {formatPrice(row.price)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone={statusTone(row.status)}>{row.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    {row.featured ? (
                      <StarIcon className="h-4 w-4 text-amber-500" aria-label="Featured" />
                    ) : (
                      <span className="text-fg/30">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-fg/55">
                    {formatDateUTC(row.updatedAt)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/models/${row.id}/edit`}
                        className={buttonClass("outline-light", "sm")}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className={buttonClass("danger-light", "sm")}
                        onClick={() => {
                          setError("");
                          setPendingDelete(row);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-fg/55">
                    No models yet. Create your first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-lg border border-line bg-raised p-6">
            <h3 className="text-lg font-semibold tracking-tight">Delete model</h3>
            <p className="mt-2 text-sm leading-relaxed text-fg/65">
              This permanently removes <strong>{pendingDelete.name}</strong>{" "}
              from the catalog. This action cannot be undone.
            </p>
            {error && <p className="mt-3 text-sm text-rose-500 dark:text-rose-300">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                className={buttonClass("outline-light", "md")}
                onClick={() => setPendingDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete model"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
