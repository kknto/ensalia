import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  estado: z.enum(["PENDIENTE", "EN_REVISION", "PROCESADA", "OBSERVADA"]),
  motivoObservacion: z.string().trim().max(500).nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Estado inválido" }, { status: 400 });
  }

  const existing = await prisma.capturaHojaCampo.findUnique({ where: { id }, select: { id: true } });
  if (!existing) {
    return Response.json({ error: "Captura no encontrada" }, { status: 404 });
  }

  const updated = await prisma.capturaHojaCampo.update({
    where: { id },
    data: {
      estado: parsed.data.estado,
      motivoObservacion: parsed.data.motivoObservacion ?? null,
    },
  });

  return Response.json({ captura: updated });
}
