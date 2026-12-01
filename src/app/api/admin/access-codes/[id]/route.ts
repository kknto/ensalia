import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const existing = await prisma.codigoAcceso.findUnique({ where: { id }, select: { id: true } });
  if (!existing) {
    return Response.json({ error: "Código no encontrado" }, { status: 404 });
  }

  await prisma.codigoAcceso.update({
    where: { id },
    data: { activo: false },
  });

  return Response.json({ ok: true });
}
