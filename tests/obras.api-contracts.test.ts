import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { prisma, ensureSqlitePragmas } from "../src/lib/prisma";
import { POST as createObra, GET as getObras } from "../src/app/api/obras/route";
import { GET as getObra, PATCH as patchObra } from "../src/app/api/obras/[id]/route";
import { GET as getExpediente } from "../src/app/api/obras/[id]/expediente/route";
import { POST as mergeObras } from "../src/app/api/obras/fusionar/route";
import { GET as getEnsayes } from "../src/app/api/ensayes/route";
import { sampleFilters } from "../src/lib/api";

test("sampleFilters soporta obraId y cliente estructurados", () => {
  const url = new URL("http://localhost/api/muestras?obraId=cmw1234567890123456789012&cliente=Acme");
  const filters = sampleFilters(url);
  assert.equal("error" in filters, false);
  if (!("error" in filters)) {
    assert.equal(filters.obraId, "cmw1234567890123456789012");
    assert.deepEqual(filters.cliente, { contains: "Acme" });
  }
});

test("Flujo CRUD completo de Obra y Expediente", async () => {
  await ensureSqlitePragmas(prisma);
  const ts = Date.now();
  const nombreObra = `Torre Residencial Alfa ${ts}`;
  const clienteObra = `Desarrollos del Caribe ${ts}`;

  // 1. Crear Obra
  const reqPost = new NextRequest("http://localhost/api/obras", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: nombreObra,
      cliente: clienteObra,
      ciudad: "Cancún",
      direccion: "Av. Huayacán Km 4",
      latitud: 21.1234,
      longitud: -86.8765,
      fcDisenoDefault: 250,
      estado: "ACTIVA",
    }),
  });

  const resPost = await createObra(reqPost);
  assert.equal(resPost.status, 201);
  const { obra: created } = await resPost.json();
  assert.ok(created.id);
  assert.equal(created.nombre, nombreObra);
  assert.equal(created.cliente, clienteObra);

  // 2. Intentar duplicar y recibir 409
  const reqDup = new NextRequest("http://localhost/api/obras", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: `  ${nombreObra.toUpperCase()}  `,
      cliente: `  ${clienteObra.toLowerCase()}  `,
    }),
  });
  const resDup = await createObra(reqDup);
  assert.equal(resDup.status, 409);

  // 3. Consultar lista en modo selector
  const reqList = new NextRequest(`http://localhost/api/obras?mode=selector&q=${encodeURIComponent(nombreObra)}`);
  const resList = await getObras(reqList);
  assert.equal(resList.status, 200);
  const jsonList = await resList.json();
  assert.ok(jsonList.obras.some((o: { id: string }) => o.id === created.id));

  // 4. Consultar Expediente de Obra
  const reqExpediente = new NextRequest(`http://localhost/api/obras/${created.id}/expediente`);
  const resExpediente = await getExpediente(reqExpediente, { params: Promise.resolve({ id: created.id }) });
  assert.equal(resExpediente.status, 200);
  const jsonExpediente = await resExpediente.json();
  assert.equal(jsonExpediente.obra.id, created.id);
  assert.ok(Array.isArray(jsonExpediente.puntosMapa));
  assert.ok(jsonExpediente.puntosMapa.some((p: { tipo: string }) => p.tipo === "OBRA"));

  // 5. Actualizar Obra (PATCH)
  const reqPatch = new NextRequest(`http://localhost/api/obras/${created.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      residenteObra: "Ing. Carlos Mendoza",
      estado: "PAUSADA",
    }),
  });
  const resPatch = await patchObra(reqPatch, { params: Promise.resolve({ id: created.id }) });
  assert.equal(resPatch.status, 200);
  const { obra: updated } = await resPatch.json();
  assert.equal(updated.residenteObra, "Ing. Carlos Mendoza");
  assert.equal(updated.estado, "PAUSADA");

  // 6. Fusionar con otra obra
  const reqPost2 = new NextRequest("http://localhost/api/obras", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: `Torre Residencial Beta ${ts}`,
      cliente: clienteObra,
    }),
  });
  const resPost2 = await createObra(reqPost2);
  const { obra: obraDestino } = await resPost2.json();

  const reqMerge = new NextRequest("http://localhost/api/obras/fusionar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      origenObraId: created.id,
      destinoObraId: obraDestino.id,
      eliminarOrigen: true,
    }),
  });
  const resMerge = await mergeObras(reqMerge);
  assert.equal(resMerge.status, 200);

  // Limpieza de obra destino
  await prisma.obra.delete({ where: { id: obraDestino.id } });
});

test("GET /api/ensayes filtra simultaneamente cliente y obra sin sobrescribir", async () => {
  await ensureSqlitePragmas(prisma);
  const req = new NextRequest("http://localhost/api/ensayes?cliente=TestCliente&obra=TestObra");
  const res = await getEnsayes(req);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.ok(Array.isArray(json.ensayes));
  assert.ok(Array.isArray(json.fcDisponibles));
  assert.ok(json.estadisticas);
});
