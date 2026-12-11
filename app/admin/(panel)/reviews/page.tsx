import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDateUTC } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Review Logs",
  description: "Automated review agent findings for Tigard Cars.",
};

export default async function AdminReviewsPage() {
  const logs = await prisma.reviewLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Review logs</h1>
        <p className="mt-1 text-sm text-fg/55">
          Findings recorded by the automated review agent.
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-lg border border-line bg-raised p-10 text-center">
          <p className="text-sm font-medium text-fg">
            No review entries yet
          </p>
          <p className="mt-2 text-sm text-fg/55">
            Entries will appear here once the scheduled review agent has run.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {logs.map((log) => (
            <li
              key={log.id}
              className="rounded-lg border border-line bg-raised p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <p className="font-semibold text-fg">{log.source}</p>
                  <Badge tone={statusTone(log.status)}>{log.status}</Badge>
                </div>
                <p className="text-xs text-fg/45">
                  {formatDateUTC(log.createdAt.toISOString())}
                </p>
              </div>
              <p className="mt-3 text-sm font-medium text-fg">
                {log.summary}
              </p>
              {log.findings && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-fg/55">
                    Findings
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-fg/65">
                    {log.findings}
                  </p>
                </div>
              )}
              {log.improvements && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-fg/55">
                    Improvements
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-fg/65">
                    {log.improvements}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
