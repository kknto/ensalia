import { Prisma, PrismaClient } from "@prisma/client";
import { normalizeCatalogText, getObraUniqueKey } from "./normalize";

export interface ResolveObraInput {
  obraId?: string | null;
  obra?: string | null;
  cliente?: string | null;
  ciudad?: string | null;
  direccion?: string | null;
  coordenadasColado?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  precisionM?: number | null;
  residenteObra?: string | null;
}

export interface ResolvedObraResult {
  id: string;
  nombre: string;
  cliente: string;
  ciudad?: string | null;
  direccion?: string | null;
  latitud?: number | null;
  longitud?: number | null;
}

/**
 * Resuelve una Obra existente por su obraId o por la tupla (cliente, obra).
 * Si no existe y se proporcionan cliente y obra, la crea automáticamente dentro de la transacción.
 */
export async function resolveOrCreateObra(
  tx: Prisma.TransactionClient,
  input: ResolveObraInput
): Promise<ResolvedObraResult> {
  // 1. Si se proporciona obraId explícito, buscar directamente
  if (input.obraId && typeof input.obraId === "string" && input.obraId.trim()) {
    const existing = await tx.obra.findUnique({
      where: { id: input.obraId.trim() },
      select: {
        id: true,
        nombre: true,
        cliente: true,
        ciudad: true,
        direccion: true,
        latitud: true,
        longitud: true,
      },
    });

    if (existing) {
      return existing;
    }
  }

  // 2. Si no hay obraId o no se encontró, resolver por cliente y obra en texto
  const clienteRaw = input.cliente?.trim() || "GENERAL";
  const obraRaw = input.obra?.trim() || "OBRA GENERAL";

  const { clienteNormalizado, nombreNormalizado } = getObraUniqueKey(clienteRaw, obraRaw);

  const existingByNames = await tx.obra.findUnique({
    where: {
      clienteNormalizado_nombreNormalizado: {
        clienteNormalizado,
        nombreNormalizado,
      },
    },
    select: {
      id: true,
      nombre: true,
      cliente: true,
      ciudad: true,
      direccion: true,
      latitud: true,
      longitud: true,
    },
  });

  if (existingByNames) {
    // Si la obra existente no tiene coordenadas pero el input actual sí, actualizar coordenadas
    if (
      (existingByNames.latitud === null || existingByNames.longitud === null) &&
      typeof input.latitud === "number" &&
      typeof input.longitud === "number"
    ) {
      await tx.obra.update({
        where: { id: existingByNames.id },
        data: {
          latitud: input.latitud,
          longitud: input.longitud,
          precisionM: input.precisionM ?? undefined,
          coordenadasTexto: input.coordenadasColado ?? undefined,
          ciudad: existingByNames.ciudad || input.ciudad || undefined,
          direccion: existingByNames.direccion || input.direccion || undefined,
        },
      });
      existingByNames.latitud = input.latitud;
      existingByNames.longitud = input.longitud;
    }
    return existingByNames;
  }

  // 3. Crear nueva Obra en catálogo
  const created = await tx.obra.create({
    data: {
      nombre: obraRaw,
      nombreNormalizado,
      cliente: clienteRaw,
      clienteNormalizado,
      ciudad: input.ciudad?.trim() || null,
      direccion: input.direccion?.trim() || null,
      coordenadasTexto: input.coordenadasColado?.trim() || null,
      latitud: input.latitud ?? null,
      longitud: input.longitud ?? null,
      precisionM: input.precisionM ?? null,
      residenteObra: input.residenteObra?.trim() || null,
      estado: "ACTIVA",
    },
    select: {
      id: true,
      nombre: true,
      cliente: true,
      ciudad: true,
      direccion: true,
      latitud: true,
      longitud: true,
    },
  });

  return created;
}

/**
 * Script de conciliación post-backfill idempotente.
 * Se ejecuta al iniciar o en seed para garantizar que no existan colisiones P2002
 * ni registros de Colado/Muestra con obraId huérfano.
 */
export async function reconcileObrasPostBackfill(client: PrismaClient): Promise<{
  fused: number;
  reassignedColados: number;
  reassignedMuestras: number;
}> {
  let fused = 0;
  let reassignedColados = 0;
  let reassignedMuestras = 0;

  // 1. Obtener todas las obras para verificar normalización completa en JS
  const todasObras = await client.obra.findMany();
  const grupos = new Map<string, typeof todasObras>();

  for (const o of todasObras) {
    const key = `${normalizeCatalogText(o.cliente)}:::${normalizeCatalogText(o.nombre)}`;
    const list = grupos.get(key) || [];
    list.push(o);
    grupos.set(key, list);
  }

  for (const [key, lista] of grupos.entries()) {
    const [clienteNorm, nombreNorm] = key.split(":::");

    if (lista.length > 1) {
      // Colisión potencial de nombres que SQLite no distinguió (ej. espacios múltiples o acentos combinantes)
      // Fusionar determinísticamente hacia la obra más antigua o más completa
      const canonica = lista.reduce((prev, curr) => {
        const scorePrev = (prev.latitud ? 2 : 0) + (prev.direccion ? 1 : 0);
        const scoreCurr = (curr.latitud ? 2 : 0) + (curr.direccion ? 1 : 0);
        if (scoreCurr > scorePrev) return curr;
        return prev.creadoEn.getTime() <= curr.creadoEn.getTime() ? prev : curr;
      });

      const duplicadas = lista.filter((o) => o.id !== canonica.id);

      await client.$transaction(async (tx) => {
        for (const dup of duplicadas) {
          await tx.colado.updateMany({
            where: { obraId: dup.id },
            data: { obraId: canonica.id },
          });
          await tx.muestra.updateMany({
            where: { obraId: dup.id },
            data: { obraId: canonica.id },
          });
          await tx.obra.delete({
            where: { id: dup.id },
          });
          fused++;
        }

        await tx.obra.update({
          where: { id: canonica.id },
          data: {
            clienteNormalizado: clienteNorm,
            nombreNormalizado: nombreNorm,
          },
        });
      });
    } else {
      const unica = lista[0];
      if (
        unica.clienteNormalizado !== clienteNorm ||
        unica.nombreNormalizado !== nombreNorm
      ) {
        await client.obra.update({
          where: { id: unica.id },
          data: {
            clienteNormalizado: clienteNorm,
            nombreNormalizado: nombreNorm,
          },
        });
      }
    }
  }

  // 2. Vincular colados huérfanos con obraId == null
  const coladosHuerfanos = await client.colado.findMany({
    where: { obraId: null },
    select: {
      id: true,
      cliente: true,
      obra: true,
      ciudad: true,
      direccion: true,
      latitud: true,
      longitud: true,
    },
  });

  for (const c of coladosHuerfanos) {
    await client.$transaction(async (tx) => {
      const res = await resolveOrCreateObra(tx, {
        cliente: c.cliente,
        obra: c.obra,
        ciudad: c.ciudad,
        direccion: c.direccion,
        latitud: c.latitud,
        longitud: c.longitud,
      });
      await tx.colado.update({
        where: { id: c.id },
        data: { obraId: res.id },
      });
      reassignedColados++;
    });
  }

  // 3. Vincular muestras huérfanas con obraId == null
  const muestrasHuerfanas = await client.muestra.findMany({
    where: { obraId: null },
    select: {
      id: true,
      cliente: true,
      obra: true,
      ciudad: true,
      direccion: true,
      latitud: true,
      longitud: true,
    },
  });

  for (const m of muestrasHuerfanas) {
    await client.$transaction(async (tx) => {
      const res = await resolveOrCreateObra(tx, {
        cliente: m.cliente,
        obra: m.obra,
        ciudad: m.ciudad,
        direccion: m.direccion,
        latitud: m.latitud,
        longitud: m.longitud,
      });
      await tx.muestra.update({
        where: { id: m.id },
        data: { obraId: res.id },
      });
      reassignedMuestras++;
    });
  }

  return { fused, reassignedColados, reassignedMuestras };
}
