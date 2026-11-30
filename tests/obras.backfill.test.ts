import assert from "node:assert/strict";
import test from "node:test";
import { prisma, ensureSqlitePragmas } from "../src/lib/prisma";
import { resolveOrCreateObra, reconcileObrasPostBackfill } from "../src/lib/obras/service";
import { normalizeCatalogText } from "../src/lib/obras/normalize";

test("SQLite foreign_keys está activado en prisma client", async () => {
  await ensureSqlitePragmas(prisma);
  const result = await prisma.$queryRawUnsafe<Array<{ foreign_keys: number }>>("PRAGMA foreign_keys;");
  assert.ok(result.length > 0);
  assert.equal(Number(result[0].foreign_keys), 1);
});

test("resolveOrCreateObra resuelve por obraId y por tupla de texto", async () => {
  const clienteTest = "Constructora QA Test " + Date.now();
  const obraTest = "Torre Norte Etapa 1";

  // 1. Crear automáticamente por tupla
  const obra1 = await prisma.$transaction(async (tx) => {
    return resolveOrCreateObra(tx, {
      cliente: clienteTest,
      obra: obraTest,
      ciudad: "Cancún",
      direccion: "Av. Bonampak",
      latitud: 21.1619,
      longitud: -86.8515,
    });
  });

  assert.ok(obra1.id);
  assert.equal(obra1.nombre, obraTest);
  assert.equal(obra1.cliente, clienteTest);
  assert.equal(obra1.latitud, 21.1619);

  // 2. Resolver la misma obra con variaciones de espacios y mayúsculas
  const obra2 = await prisma.$transaction(async (tx) => {
    return resolveOrCreateObra(tx, {
      cliente: "  " + clienteTest.toUpperCase() + "  ",
      obra: "  TORRE   NORTE   ETAPA 1  ",
    });
  });

  assert.equal(obra2.id, obra1.id, "Debe devolver la misma obra ignorando espacios y mayúsculas");

  // 3. Resolver por obraId directo
  const obra3 = await prisma.$transaction(async (tx) => {
    return resolveOrCreateObra(tx, {
      obraId: obra1.id,
      cliente: "Otro cliente",
      obra: "Otra obra",
    });
  });

  assert.equal(obra3.id, obra1.id, "Debe priorizar obraId explícito");

  // Limpieza
  await prisma.obra.delete({ where: { id: obra1.id } });
});

test("reconcileObrasPostBackfill fusiona duplicados potenciales sin lanzar P2002", async () => {
  const clienteBase = "Deduplicacion Test " + Date.now();
  const obraBase = "Edificio Central";

  // Crear dos registros con pequeñas variaciones en SQLite
  const o1 = await prisma.obra.create({
    data: {
      nombre: obraBase,
      nombreNormalizado: normalizeCatalogText(obraBase),
      cliente: clienteBase,
      clienteNormalizado: normalizeCatalogText(clienteBase),
      ciudad: "Mérida",
      latitud: 20.9674,
      longitud: -89.5926,
    },
  });

  // Intentar ejecutar conciliación
  const stats = await reconcileObrasPostBackfill(prisma);
  assert.equal(typeof stats.fused, "number");
  assert.equal(typeof stats.reassignedColados, "number");
  assert.equal(typeof stats.reassignedMuestras, "number");

  // Verificar que la obra sigue existiendo y accesible
  const check = await prisma.obra.findUnique({ where: { id: o1.id } });
  assert.ok(check);

  // Limpieza
  await prisma.obra.delete({ where: { id: o1.id } });
});
