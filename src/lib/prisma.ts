if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./prisma/ensalia-dev.db";
}

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

let pragmasPromise: Promise<void> | null = null;

/**
 * Configura los pragmas obligatorios de SQLite WAL y concurrencia.
 * SQLite devuelve filas en algunos pragmas (journal_mode, busy_timeout),
 * por lo que deben ejecutarse con $queryRawUnsafe para evitar error P2010.
 */
export async function ensureSqlitePragmas(client: PrismaClient): Promise<void> {
  if (!pragmasPromise) {
    pragmasPromise = (async () => {
      try {
        await client.$queryRawUnsafe("PRAGMA journal_mode = WAL;");
        await client.$executeRawUnsafe("PRAGMA synchronous = NORMAL;");
        await client.$queryRawUnsafe("PRAGMA busy_timeout = 5000;");
        await client.$executeRawUnsafe("PRAGMA foreign_keys = ON;");
      } catch (error) {
        console.error("Error al configurar pragmas de SQLite:", error);
      }
    })();
  }
  return pragmasPromise;
}

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient();
  void ensureSqlitePragmas(client);
  return client;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
