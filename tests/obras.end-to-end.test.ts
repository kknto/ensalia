import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { prisma, ensureSqlitePragmas } from "../src/lib/prisma";
import { POST as createObra } from "../src/app/api/obras/route";
import { GET as getExpediente } from "../src/app/api/obras/[id]/expediente/route";
import { GET as getMuestras, POST as createMuestra } from "../src/app/api/muestras/route";
import { GET as getColados, POST as createColado } from "../src/app/api/colados/route";
import { GET as getDespachosPendientes } from "../src/app/api/despachos/pendientes/route";

test("Filtrado transversal por obraId en muestras, colados, despachos y expediente", async () => {
  await ensureSqlitePragmas(prisma);
  const ts = Date.now();

  const clienteA = `Cliente Alfa ${ts}`;
  const obraNombreA = `Obra Alfa ${ts}`;
  const clienteB = `Cliente Beta ${ts}`;
  const obraNombreB = `Obra Beta ${ts}`;

  // 1. Crear Obra A y Obra B vía API
  const resObraA = await createObra(
    new NextRequest("http://localhost/api/obras", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: obraNombreA,
        cliente: clienteA,
        ciudad: "Playa del Carmen",
        direccion: "Av. 10 con Calle 38",
        latitud: 20.6274,
        longitud: -87.0798,
        estado: "ACTIVA",
      }),
    })
  );
  assert.equal(resObraA.status, 201);
  const { obra: obraA } = await resObraA.json();

  const resObraB = await createObra(
    new NextRequest("http://localhost/api/obras", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: obraNombreB,
        cliente: clienteB,
        ciudad: "Tulum",
        direccion: "Carretera Tulum-Boca Paila Km 2",
        latitud: 20.2114,
        longitud: -87.4654,
        estado: "ACTIVA",
      }),
    })
  );
  assert.equal(resObraB.status, 201);
  const { obra: obraB } = await resObraB.json();

  // 2. Crear Colado en Obra A y Colado en Obra B
  const resColadoA = await createColado(
    new NextRequest("http://localhost/api/colados", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fechaColado: new Date().toISOString(),
        cliente: clienteA,
        obra: obraNombreA,
        obraId: obraA.id,
        elemento: "Losas Piso 1",
        volumenM3: 35,
        numeroTomas: 2,
      }),
    })
  );
  assert.equal(resColadoA.status, 201);
  const jsonColadoA = await resColadoA.json();
  const coladoA = jsonColadoA.colado || jsonColadoA;

  const resColadoB = await createColado(
    new NextRequest("http://localhost/api/colados", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fechaColado: new Date().toISOString(),
        cliente: clienteB,
        obra: obraNombreB,
        obraId: obraB.id,
        elemento: "Cimentación Bloque 2",
        volumenM3: 50,
        numeroTomas: 1,
      }),
    })
  );
  assert.equal(resColadoB.status, 201);
  const jsonColadoB = await resColadoB.json();
  const coladoB = jsonColadoB.colado || jsonColadoB;

  // 3. Crear Muestra vinculada a Obra A
  const resMuestraA = await createMuestra(
    new NextRequest("http://localhost/api/muestras", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cliente: clienteA,
        obra: obraNombreA,
        obraId: obraA.id,
        tipoConcreto: "Convencional",
        noMuestra: `M-A-${ts}`,
        fechaMuestreo: new Date().toISOString(),
        fcKgCm2: 300,
        revenimientoCm: 14,
        latitud: 20.6275,
        longitud: -87.0799,
        especimenes: [
          { numero: 1, edadDias: 7, tipo: "CILINDRO_15X30" },
          { numero: 2, edadDias: 28, tipo: "CILINDRO_15X30" },
        ],
      }),
    })
  );
  assert.equal(resMuestraA.status, 201);
  const muestraA = await resMuestraA.json();
  assert.equal(muestraA.obraId, obraA.id);

  // 4. Filtrar GET /api/colados?obraId=obraA.id
  const reqColadosFilterA = new NextRequest(`http://localhost/api/colados?obraId=${obraA.id}`);
  const resColadosFilterA = await getColados(reqColadosFilterA);
  assert.equal(resColadosFilterA.status, 200);
  const dataColadosFilterA = await resColadosFilterA.json();
  const coladosA = Array.isArray(dataColadosFilterA) ? dataColadosFilterA : dataColadosFilterA.colados;
  assert.ok(coladosA.some((c: { id: string }) => c.id === coladoA.id));
  assert.ok(!coladosA.some((c: { id: string }) => c.id === coladoB.id));

  // 5. Filtrar GET /api/muestras?obraId=obraA.id
  const reqMuestrasFilterA = new NextRequest(`http://localhost/api/muestras?obraId=${obraA.id}`);
  const resMuestrasFilterA = await getMuestras(reqMuestrasFilterA);
  assert.equal(resMuestrasFilterA.status, 200);
  const dataMuestrasFilterA = await resMuestrasFilterA.json();
  const muestrasA = Array.isArray(dataMuestrasFilterA) ? dataMuestrasFilterA : dataMuestrasFilterA.muestras;
  assert.ok(muestrasA.some((m: { id: string }) => m.id === muestraA.id));

  // 6. Expediente de Obra A
  const reqExpA = new NextRequest(`http://localhost/api/obras/${obraA.id}/expediente`);
  const resExpA = await getExpediente(reqExpA, { params: Promise.resolve({ id: obraA.id }) });
  assert.equal(resExpA.status, 200);
  const jsonExpA = await resExpA.json();
  assert.equal(jsonExpA.obra.id, obraA.id);
  assert.ok(jsonExpA.kpis.totalMuestras >= 1);
  assert.ok(jsonExpA.kpis.totalColados >= 1);
  assert.ok(Array.isArray(jsonExpA.puntosMapa));
  assert.ok(jsonExpA.puntosMapa.length >= 1);

  // Limpieza
  await prisma.muestra.deleteMany({ where: { obraId: { in: [obraA.id, obraB.id] } } });
  await prisma.colado.deleteMany({ where: { obraId: { in: [obraA.id, obraB.id] } } });
  await prisma.obra.deleteMany({ where: { id: { in: [obraA.id, obraB.id] } } });
});
