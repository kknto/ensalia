if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./prisma/ensalia-dev.db";
}

import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";

const CLOUDFLARE_CONTEXT_SYMBOL = Symbol.for("__cloudflare-context__");
type D1Binding = ConstructorParameters<typeof PrismaD1>[0];

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  [key: symbol]: { env?: { DB?: D1Binding } } | undefined;
};

const d1ClientCache = new WeakMap<object, PrismaClient>();
let localPrisma: PrismaClient | undefined = globalForPrisma.prisma;
let pragmasPromise: Promise<void> | null = null;

function getCloudflareD1Binding(): D1Binding | undefined {
  return globalForPrisma[CLOUDFLARE_CONTEXT_SYMBOL]?.env?.DB;
}

/**
 * Configura los pragmas obligatorios de SQLite WAL y concurrencia en entorno local.
 * SQLite devuelve filas en algunos pragmas (journal_mode, busy_timeout),
 * por lo que deben ejecutarse con $queryRawUnsafe para evitar error P2010.
 * En Cloudflare D1 no aplica porque D1 gestiona su propia persistencia distribuida.
 */
export async function ensureSqlitePragmas(client: PrismaClient): Promise<void> {
  if (getCloudflareD1Binding()) return;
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

function getLocalPrismaClient(): PrismaClient {
  if (!localPrisma) {
    localPrisma = new PrismaClient();
    void ensureSqlitePragmas(localPrisma);
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = localPrisma;
    }
  }
  return localPrisma;
}

function getActivePrismaClient(): PrismaClient {
  const d1 = getCloudflareD1Binding();
  if (d1 && typeof d1 === "object") {
    let client = d1ClientCache.get(d1);
    if (!client) {
      client = new PrismaClient({ adapter: new PrismaD1(d1) });
      d1ClientCache.set(d1, client);
    }
    return client;
  }
  return getLocalPrismaClient();
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getActivePrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
