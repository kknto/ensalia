import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { prisma, ensureSqlitePragmas } from "../src/lib/prisma";
import { POST as createColado, PATCH as patchColado } from "../src/app/api/colados/route";
import { PATCH as patchColadoById } from "../src/app/api/colados/[id]/route";
import { POST as createMuestrasColado } from "../src/app/api/colados/[id]/muestras/route";
import { POST as createMuestra } from "../src/app/api/muestras/route";
import { PATCH as patchMuestra } from "../src/app/api/muestras/[id]/route";

test("Editar colado propaga cliente, obra y obraId a sus muestras", async () => {
  await ensureSqlitePragmas(prisma);
  const ts = Date.now();
  const clienteInicial = `Cliente Sincronia ${ts}`;
  const obraInicial = `Obra Origen ${ts}`;

  // 1. Crear colado
  const reqColado = new NextRequest("http://localhost/api/colados", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fechaColado: new Date().toISOString(),
      cliente: clienteInicial,
      obra: obraInicial,
      elemento: "Losa Nivel 2",
      numeroTomas: 3,
    }),
  });
  const resColado = await createColado(reqColado);
  assert.equal(resColado.status, 201);
  const colado = await resColado.json();
  assert.ok(colado.obraId);

  // 2. Generar 2 muestras en ese colado
  const reqMuestras = new NextRequest(`http://localhost/api/colados/${colado.id}/muestras`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cantidad: 2 }),
  });
  const resMuestras = await createMuestrasColado(reqMuestras, { params: Promise.resolve({ id: colado.id }) });
  assert.equal(resMuestras.status, 201);
  const { muestras } = await resMuestras.json();
  assert.equal(muestras.length, 2);
  assert.equal(muestras[0].obraId, colado.obraId);

  // 3. Modificar la obra del colado
  const nuevaObra = `Obra Destino Sincronizada ${ts}`;
  const reqPatch = new NextRequest(`http://localhost/api/colados/${colado.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      version: 1, // el colado incrementó versión al crear muestras
      obra: nuevaObra,
    }),
  });
  const resPatch = await patchColadoById(reqPatch, { params: Promise.resolve({ id: colado.id }) });
  assert.equal(resPatch.status, 200);
  const coladoActualizado = await resPatch.json();
  assert.equal(coladoActualizado.obra, nuevaObra);

  // 4. Verificar que las muestras hijas heredaron la nueva obra y nuevo obraId
  const muestrasHijas = await prisma.muestra.findMany({ where: { coladoId: colado.id } });
  for (const m of muestrasHijas) {
    assert.equal(m.obra, nuevaObra);
    assert.equal(m.obraId, coladoActualizado.obraId);
  }

  // Limpieza
  await prisma.muestra.deleteMany({ where: { coladoId: colado.id } });
  await prisma.colado.delete({ where: { id: colado.id } });
  if (colado.obraId) await prisma.obra.delete({ where: { id: colado.obraId } }).catch(() => {});
  if (coladoActualizado.obraId) await prisma.obra.delete({ where: { id: coladoActualizado.obraId } }).catch(() => {});
});
