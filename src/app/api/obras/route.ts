import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obraSchema } from "@/lib/validation";
import { parseJson, errorResponse } from "@/lib/api";
import { normalizeCatalogText, getObraUniqueKey } from "@/lib/obras/normalize";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get("q")?.trim();
    const estado = url.searchParams.get("estado")?.trim();
    const cliente = url.searchParams.get("cliente")?.trim();
    const mode = url.searchParams.get("mode")?.trim();
    const includeStats = url.searchParams.get("includeStats") === "true";
    const takeParam = url.searchParams.get("take");
    const take = takeParam ? Math.min(Math.max(1, parseInt(takeParam, 10) || 50), 500) : (mode === "selector" ? 500 : 100);

    const where: any = {};

    if (estado && estado !== "TODAS") {
      where.estado = estado;
    }

    if (cliente) {
      where.cliente = { contains: cliente };
    }

    if (q) {
      const qNorm = normalizeCatalogText(q);
      where.OR = [
        { nombre: { contains: q } },
        { cliente: { contains: q } },
        { nombreNormalizado: { contains: qNorm } },
        { clienteNormalizado: { contains: qNorm } },
        { ciudad: { contains: q } },
        { direccion: { contains: q } },
        { codigo: { contains: q } },
      ];
    }

    if (mode === "selector") {
      const obras = await prisma.obra.findMany({
        where,
        select: {
          id: true,
          nombre: true,
          cliente: true,
          estado: true,
          ciudad: true,
          direccion: true,
          latitud: true,
          longitud: true,
          fcDisenoDefault: true,
        },
        orderBy: [{ nombre: "asc" }],
        take,
      });

      return NextResponse.json({ obras, total: obras.length });
    }

    const [obras, total] = await Promise.all([
      prisma.obra.findMany({
        where,
        include: includeStats ? {
          _count: {
            select: { muestras: true, colados: true },
          },
        } : undefined,
        orderBy: [{ actualizadoEn: "desc" }],
        take,
      }),
      prisma.obra.count({ where }),
    ]);

    return NextResponse.json({ obras, total });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await parseJson(request);
    const parsed = obraSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos de obra inválidos", details: parsed.error.format() }, { status: 400 });
    }

    const data = parsed.data;
    const { clienteNormalizado, nombreNormalizado } = getObraUniqueKey(data.cliente, data.nombre);

    const existing = await prisma.obra.findUnique({
      where: {
        clienteNormalizado_nombreNormalizado: {
          clienteNormalizado,
          nombreNormalizado,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Ya existe una obra con ese nombre para este cliente.", existingObraId: existing.id },
        { status: 409 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const obra = await tx.obra.create({
        data: {
          ...data,
          nombreNormalizado,
          clienteNormalizado,
        },
      });

      // Registrar también en catálogos auxiliares de forma idempotente
      await tx.catalogo.upsert({
        where: { tipo_nombre: { tipo: "OBRA", nombre: obra.nombre } },
        update: { activo: true },
        create: { tipo: "OBRA", nombre: obra.nombre, activo: true },
      });
      await tx.catalogo.upsert({
        where: { tipo_nombre: { tipo: "CLIENTE", nombre: obra.cliente } },
        update: { activo: true },
        create: { tipo: "CLIENTE", nombre: obra.cliente, activo: true },
      });

      return obra;
    });

    return NextResponse.json({ obra: created }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
