import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isModuleActive } from "@/lib/licensing/engine";
import { CodigoModulo } from "@prisma/client";
import { errorResponse } from "@/lib/api";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const obra = await prisma.obra.findUnique({
      where: { id },
      include: {
        perfilCliente: {
          select: { id: true, clave: true, nombreInterno: true },
        },
      },
    });

    if (!obra) {
      return NextResponse.json({ error: "Obra no encontrada." }, { status: 404 });
    }

    // 1. Resumen y KPIs de muestras y colados
    const [muestrasResumen, coladosResumen, colados, muestras] = await Promise.all([
      prisma.muestra.groupBy({
        by: ["estatusBitacora"],
        where: { obraId: id },
        _count: { id: true },
      }),
      prisma.colado.groupBy({
        by: ["estado"],
        where: { obraId: id },
        _count: { id: true },
      }),
      prisma.colado.findMany({
        where: { obraId: id },
        orderBy: { fechaColado: "desc" },
        take: 30,
        select: {
          id: true,
          folio: true,
          fechaColado: true,
          elemento: true,
          volumenM3: true,
          fcKgCm2: true,
          estado: true,
          latitud: true,
          longitud: true,
          precisionM: true,
          _count: { select: { muestras: true } },
        },
      }),
      prisma.muestra.findMany({
        where: { obraId: id },
        orderBy: { fechaMuestreo: "desc" },
        take: 50,
        select: {
          id: true,
          idMuestra: true,
          noMuestra: true,
          fechaMuestreo: true,
          elemento: true,
          fcKgCm2: true,
          estatusBitacora: true,
          estatusRecoleccion: true,
          latitud: true,
          longitud: true,
          precisionM: true,
          coordenadasColado: true,
          colado: {
            select: { id: true, folio: true },
          },
        },
      }),
    ]);

    // Calcular KPIs
    const totalMuestras = muestrasResumen.reduce((acc, curr) => acc + curr._count.id, 0);
    const borradores = muestrasResumen.find(m => m.estatusBitacora === "BORRADOR")?._count.id || 0;
    const revisadas = muestrasResumen.find(m => m.estatusBitacora === "REVISADA")?._count.id || 0;
    const cerradas = muestrasResumen.find(m => m.estatusBitacora === "CERRADA")?._count.id || 0;
    const anuladas = muestrasResumen.find(m => m.estatusBitacora === "ANULADA")?._count.id || 0;

    const totalColados = coladosResumen.reduce((acc, curr) => acc + curr._count.id, 0);
    const coladosAbiertos = coladosResumen.find(c => c.estado === "ABIERTO")?._count.id || 0;

    // 2. Colección de puntos para el mapa OpenStreetMap multi-pin
    const puntosMapa: Array<{
      id: string;
      tipo: "OBRA" | "COLADO" | "MUESTRA";
      etiqueta: string;
      titulo: string;
      subtitulo?: string;
      latitud: number;
      longitud: number;
      precisionM?: number | null;
      estado?: string;
    }> = [];

    // Pin de sede de la obra
    if (typeof obra.latitud === "number" && typeof obra.longitud === "number") {
      const lbl = `Sede: ${obra.nombre}`;
      puntosMapa.push({
        id: obra.id,
        tipo: "OBRA",
        etiqueta: lbl,
        titulo: lbl,
        subtitulo: obra.direccion || obra.ciudad || undefined,
        latitud: obra.latitud,
        longitud: obra.longitud,
        precisionM: obra.precisionM,
        estado: obra.estado,
      });
    }

    // Pines de colados georreferenciados
    for (const c of colados) {
      if (typeof c.latitud === "number" && typeof c.longitud === "number") {
        const lbl = `Colado: ${c.folio}`;
        puntosMapa.push({
          id: c.id,
          tipo: "COLADO",
          etiqueta: lbl,
          titulo: lbl,
          subtitulo: c.elemento || undefined,
          latitud: c.latitud,
          longitud: c.longitud,
          precisionM: c.precisionM,
          estado: c.estado,
        });
      }
    }

    // Pines de muestras georreferenciadas
    for (const m of muestras) {
      if (typeof m.latitud === "number" && typeof m.longitud === "number") {
        const lbl = `Muestra: ${m.idMuestra}`;
        puntosMapa.push({
          id: m.id,
          tipo: "MUESTRA",
          etiqueta: lbl,
          titulo: lbl,
          subtitulo: m.elemento || `Folio ${m.noMuestra}`,
          latitud: m.latitud,
          longitud: m.longitud,
          precisionM: m.precisionM,
          estado: m.estatusBitacora,
        });
      }
    }

    // Centroide sugerido si la obra no tiene coordenadas
    let centroideSugerido: { latitud: number; longitud: number } | null = null;
    if ((obra.latitud === null || obra.longitud === null) && puntosMapa.length > 0) {
      const avgLat = puntosMapa.reduce((acc, p) => acc + p.latitud, 0) / puntosMapa.length;
      const avgLng = puntosMapa.reduce((acc, p) => acc + p.longitud, 0) / puntosMapa.length;
      centroideSugerido = { latitud: avgLat, longitud: avgLng };
    }

    // 3. Módulos bajo licenciamiento (Feature Gates)
    const [moduloFcActivo, moduloLogisticaActivo, moduloProgramacionActivo] = await Promise.all([
      isModuleActive(CodigoModulo.CURVAS_FC_FOTOS),
      isModuleActive(CodigoModulo.LOGISTICA_SALIDAS),
      isModuleActive(CodigoModulo.PROGRAMACION_ENSAYOS),
    ]);

    let ensayesFcData: any = null;
    if (moduloFcActivo) {
      const ensayes = await prisma.ensayeCompresion.findMany({
        where: {
          especimen: {
            muestra: { obraId: id },
          },
        },
        select: {
          id: true,
          resistenciaKgCm2: true,
          porcentajeFc: true,
          edadRealDias: true,
          cumpleEspecificacion: true,
          tipoFalla: true,
          fechaHoraEnsaye: true,
          especimen: {
            select: {
              numero: true,
              edadDias: true,
              muestra: {
                select: {
                  id: true,
                  idMuestra: true,
                  fcKgCm2: true,
                  fechaMuestreo: true,
                },
              },
            },
          },
        },
        orderBy: { fechaHoraEnsaye: "desc" },
      });

      const fcSet = new Set<number>();
      for (const e of ensayes) {
        const fc = Number(e.especimen?.muestra?.fcKgCm2);
        if (fc && !isNaN(fc) && fc > 0) fcSet.add(fc);
      }
      const fcDisponibles = Array.from(fcSet).sort((a, b) => a - b);

      const estadisticasPorFc: Record<number, {
        total: number;
        promedioResistencia: number;
        desviacionEstandar: number;
        coeficienteVariacion: number;
        tasaCumplimiento: number;
      }> = {};

      for (const fc of fcDisponibles) {
        const ensayesFc = ensayes.filter(e => Number(e.especimen?.muestra?.fcKgCm2) === fc && e.edadRealDias >= 28);
        if (ensayesFc.length > 0) {
          const valores = ensayesFc.map(e => Number(e.resistenciaKgCm2));
          const promedio = valores.reduce((a, b) => a + b, 0) / valores.length;
          const varianza = valores.reduce((acc, v) => acc + Math.pow(v - promedio, 2), 0) / (valores.length > 1 ? valores.length - 1 : 1);
          const desv = Math.sqrt(varianza);
          const cv = promedio > 0 ? (desv / promedio) * 100 : 0;
          const cumple = ensayesFc.filter(e => e.cumpleEspecificacion).length;

          estadisticasPorFc[fc] = {
            total: ensayesFc.length,
            promedioResistencia: Math.round(promedio * 10) / 10,
            desviacionEstandar: Math.round(desv * 10) / 10,
            coeficienteVariacion: Math.round(cv * 10) / 10,
            tasaCumplimiento: Math.round((cumple / ensayesFc.length) * 100),
          };
        }
      }

      ensayesFcData = {
        totalEnsayes: ensayes.length,
        fcDisponibles,
        estadisticasPorFc,
        ensayesRecientes: ensayes.slice(0, 30),
      };
    }

    let logisticaData: any = null;
    if (moduloLogisticaActivo) {
      const pendientes = await prisma.muestra.count({
        where: {
          obraId: id,
          estatusRecoleccion: "PENDIENTE",
        },
      });
      logisticaData = { pendientesRecoleccion: pendientes };
    }

    const kpis = {
      totalMuestras,
      borradores,
      revisadas,
      cerradas,
      anuladas,
      totalColados,
      coladosAbiertos,
      totalEspecimenes: muestras.reduce((acc, m: any) => acc + (m.especimenes?.length || 0), 0),
      especimenesEnsayados: 0,
      volumenTotalM3: colados.reduce((acc, c: any) => acc + (Number(c.volumenM3) || 0), 0),
      primerMuestreo: muestras.length > 0 ? muestras[muestras.length - 1].fechaMuestreo : null,
      ultimoMuestreo: muestras.length > 0 ? muestras[0].fechaMuestreo : null,
      ...(logisticaData ? { pendientesRecoleccion: logisticaData.pendientesRecoleccion } : {}),
    };

    return NextResponse.json({
      obra,
      resumen: kpis,
      kpis,
      puntosMapa,
      centroideSugerido,
      colados,
      muestras,
      modulosHabilitados: {
        curvasFc: moduloFcActivo,
        logistica: moduloLogisticaActivo,
        programacion: moduloProgramacionActivo,
      },
      ensayesFc: ensayesFcData,
      logistica: logisticaData,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
