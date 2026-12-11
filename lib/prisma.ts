import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// In development this module can be re-evaluated on hot reload. When that
// happens, retire the previous client: a database file replaced on disk
// (e.g. by `prisma migrate reset`) would otherwise keep being served from
// the deleted inode, since the singleton below survives reloads.
if (process.env.NODE_ENV !== "production" && globalForPrisma.prisma) {
  const stale = globalForPrisma.prisma;
  globalForPrisma.prisma = undefined;
  void stale.$disconnect().catch(() => {
    /* best-effort; the stale connection is discarded either way */
  });
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
