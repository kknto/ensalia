import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mergeObraSchema } from "@/lib/validation";
import { parseJson, errorResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const body = await parseJson(request);
    const parsed = mergeObraSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos de fusión inválidos", details: parsed.error.format() }, { status: 400 });
    }

    const { origenObraId, destinoObraId, eliminarOrigen } = parsed.data;

    if (origenObraId === destinoObraId) {
      return NextResponse.json({ error: "No se puede fusionar una obra consigo misma." }, { status: 400 });
    }

    const [origen, destino] = await Promise.all([
      prisma.obra.findUnique({ where: { id: origenObraId } }),
      prisma.obra.findUnique({ where: { id: destinoObraId } }),
    ]);

    if (!origen) {
      return NextResponse.json({ error: "Obra de origen no encontrada." }, { status: 404 });
    }
    if (!destino) {
      return NextResponse.json({ error: "Obra de destino no encontrada." }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Reasignar Colados
      const coladosUpdate = await tx.colado.updateMany({
        where: { obraId: origenObraId },
        data: {
          obraId: destinoObraId,
          obra: destino.nombre,
          cliente: destino.cliente,
        },
      });

      // Reasignar Muestras
      const muestrasUpdate = await tx.muestra.updateMany({
        where: { obraId: origenObraId },
        data: {
          obraId: destinoObraId,
          obra: destino.nombre,
          cliente: destino.cliente,
        },
      });

      // Eliminar o archivar origen
      if (eliminarOrigen) {
        await tx.obra.delete({ where: { id: origenObraId } });
      } else {
        await tx.obra.update({
          where: { id: origenObraId },
          data: {
            estado: "ARCHIVADA",
            observaciones: `Fusionada hacia ${destino.nombre} (${destino.id}) el ${new Date().toISOString()}`,
          },
        });
      }

      return {
        coladosMigrados: coladosUpdate.count,
        muestrasMigradas: muestrasUpdate.count,
      };
    });

    return NextResponse.json({
      ok: true,
      mensaje: `Fusión completada. ${result.muestrasMigradas} muestras y ${result.coladosMigrados} colados migrados a ${destino.nombre}.`,
      ...result,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
