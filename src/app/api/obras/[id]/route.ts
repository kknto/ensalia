import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obraPatchSchema } from "@/lib/validation";
import { parseJson, errorResponse } from "@/lib/api";
import { normalizeCatalogText, getObraUniqueKey } from "@/lib/obras/normalize";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const obra = await prisma.obra.findUnique({
      where: { id },
      include: {
        _count: {
          select: { muestras: true, colados: true },
        },
      },
    });

    if (!obra) {
      return NextResponse.json({ error: "Obra no encontrada." }, { status: 404 });
    }

    return NextResponse.json({ obra });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await prisma.obra.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Obra no encontrada." }, { status: 404 });
    }

    const body = await parseJson(request);
    const parsed = obraPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos", details: parsed.error.format() }, { status: 400 });
    }

    const data = parsed.data;
    const nuevoNombre = data.nombre?.trim() || existing.nombre;
    const nuevoCliente = data.cliente?.trim() || existing.cliente;

    const { clienteNormalizado, nombreNormalizado } = getObraUniqueKey(nuevoCliente, nuevoNombre);

    // Si cambió nombre o cliente, validar que no choque con otra obra
    if (
      clienteNormalizado !== existing.clienteNormalizado ||
      nombreNormalizado !== existing.nombreNormalizado
    ) {
      const duplicate = await prisma.obra.findUnique({
        where: {
          clienteNormalizado_nombreNormalizado: {
            clienteNormalizado,
            nombreNormalizado,
          },
        },
      });

      if (duplicate && duplicate.id !== id) {
        return NextResponse.json(
          { error: "Ya existe otra obra con ese nombre para este cliente.", duplicateId: duplicate.id },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const obra = await tx.obra.update({
        where: { id },
        data: {
          ...data,
          nombreNormalizado,
          clienteNormalizado,
        },
      });

      // Si cambió el nombre o el cliente de la obra, propagar a Muestra y Colado espejo
      if (nuevoNombre !== existing.nombre || nuevoCliente !== existing.cliente) {
        await tx.colado.updateMany({
          where: { obraId: id },
          data: {
            obra: nuevoNombre,
            cliente: nuevoCliente,
          },
        });

        await tx.muestra.updateMany({
          where: { obraId: id },
          data: {
            obra: nuevoNombre,
            cliente: nuevoCliente,
          },
        });
      }

      return obra;
    });

    return NextResponse.json({ obra: updated });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const counts = await prisma.obra.findUnique({
      where: { id },
      select: {
        _count: {
          select: { muestras: true, colados: true },
        },
      },
    });

    if (!counts) {
      return NextResponse.json({ error: "Obra no encontrada." }, { status: 404 });
    }

    if (counts._count.muestras > 0 || counts._count.colados > 0) {
      return NextResponse.json(
        {
          error: "No se puede eliminar una obra que tiene muestras o colados asociados. Considere cambiar su estado a ARCHIVADA o fusionarla.",
          muestras: counts._count.muestras,
          colados: counts._count.colados,
        },
        { status: 409 }
      );
    }

    await prisma.obra.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
