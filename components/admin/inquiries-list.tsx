"use client";

import { useState } from "react";
import { Badge, statusTone } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { CheckIcon } from "@/components/icons";
import { formatDateUTC } from "@/lib/utils";

export interface InquiryRow {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export function InquiriesList({ rows }: { rows: InquiryRow[] }) {
  const [items, setItems] = useState(rows);
  const [error, setError] = useState("");

  const markRead = async (id: string) => {
    const previous = items;
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, status: "READ" } : item))
    );
    setError("");
    try {
      const response = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "READ" }),
      });
      if (!response.ok) {
        setItems(previous);
        setError("Failed to mark the inquiry as read. Please try again.");
      }
    } catch {
      setItems(previous);
      setError("Network error. Please try again.");
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500 dark:text-rose-300">
          {error}
        </p>
      )}
      <ul className="space-y-4">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-lg border border-line bg-raised p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-fg">{item.fullName}</p>
                <p className="text-sm text-fg/55">{item.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                <span className="text-xs text-fg/45">
                  {formatDateUTC(item.createdAt)}
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm font-medium text-fg">{item.subject}</p>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-fg/65">
              {item.message}
            </p>
            {item.status === "NEW" && (
              <button
                type="button"
                onClick={() => markRead(item.id)}
                className={buttonClass("outline-light", "sm", "mt-4")}
              >
                <CheckIcon className="h-3.5 w-3.5" />
                Mark as read
              </button>
            )}
          </li>
        ))}
        {items.length === 0 && (
          <li className="rounded-lg border border-line bg-raised p-10 text-center text-sm text-fg/55">
            No inquiries yet.
          </li>
        )}
      </ul>
    </div>
  );
}
