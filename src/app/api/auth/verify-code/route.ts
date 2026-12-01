import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashAccessCode } from "@/lib/session";

export async function POST(request: NextRequest) {
  const sharedSecret = process.env.INTERNAL_ACCESS_SECRET;
  const headerSecret = request.headers.get("x-internal-access-secret");
  if (!sharedSecret || headerSecret !== sharedSecret) {
    return Response.json({ valid: false }, { status: 401 });
  }

  let code = "";
  try {
    const body = (await request.json()) as { code?: string };
    code = typeof body.code === "string" ? body.code.trim() : "";
  } catch {
    return Response.json({ valid: false }, { status: 400 });
  }

  if (!code) {
    return Response.json({ valid: false }, { status: 400 });
  }

  const codigoHash = await hashAccessCode(code);
  const record = await prisma.codigoAcceso.findUnique({ where: { codigoHash } });

  if (!record || !record.activo) {
    return Response.json({ valid: false }, { status: 401 });
  }

  if (record.expiraEn && record.expiraEn.getTime() <= Date.now()) {
    await prisma.codigoAcceso.update({ where: { id: record.id }, data: { activo: false } });
    return Response.json({ valid: false }, { status: 401 });
  }

  if (record.usosMaximos > 0 && record.usosActuales >= record.usosMaximos) {
    await prisma.codigoAcceso.update({ where: { id: record.id }, data: { activo: false } });
    return Response.json({ valid: false }, { status: 401 });
  }

  const nextUses = record.usosActuales + 1;
  const shouldDeactivate = record.usosMaximos > 0 && nextUses >= record.usosMaximos;

  await prisma.codigoAcceso.update({
    where: { id: record.id },
    data: {
      usosActuales: nextUses,
      ultimoUsoEn: new Date(),
      ...(shouldDeactivate ? { activo: false } : {}),
    },
  });

  return Response.json({
    valid: true,
    rol: record.rol,
    label: record.etiqueta,
    codeId: record.id,
  });
}
