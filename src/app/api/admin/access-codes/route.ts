import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateRandomAccessCode, hashAccessCode } from "@/lib/session";

const createCodeSchema = z.object({
  etiqueta: z.string().trim().min(2).max(120),
  rol: z.enum(["ADMIN", "OPERADOR_LAB", "TECNICO", "LECTURA_CLIENTE"]).default("TECNICO"),
  usosMaximos: z.number().int().min(0).max(1000).default(1),
  expiraEnHoras: z.number().int().min(1).max(24 * 365).nullable().optional(),
});

export async function GET() {
  const rows = await prisma.codigoAcceso.findMany({
    orderBy: { creadoEn: "desc" },
    take: 100,
    select: {
      id: true,
      prefijo: true,
      etiqueta: true,
      rol: true,
      usosMaximos: true,
      usosActuales: true,
      expiraEn: true,
      activo: true,
      creadoEn: true,
      ultimoUsoEn: true,
    },
  });
  return Response.json({ codes: rows });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = createCodeSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Datos inválidos", details: parsed.error.flatten() }, { status: 400 });
  }

  const rawCode = generateRandomAccessCode();
  const codigoHash = await hashAccessCode(rawCode);
  const expiraEn = parsed.data.expiraEnHoras
    ? new Date(Date.now() + parsed.data.expiraEnHoras * 3600 * 1000)
    : null;

  const created = await prisma.codigoAcceso.create({
    data: {
      codigoHash,
      prefijo: rawCode.slice(0, 8),
      etiqueta: parsed.data.etiqueta,
      rol: parsed.data.rol,
      usosMaximos: parsed.data.usosMaximos,
      expiraEn,
    },
    select: {
      id: true,
      prefijo: true,
      etiqueta: true,
      rol: true,
      usosMaximos: true,
      usosActuales: true,
      expiraEn: true,
      activo: true,
      creadoEn: true,
    },
  });

  return Response.json({ code: rawCode, record: created }, { status: 201 });
}
