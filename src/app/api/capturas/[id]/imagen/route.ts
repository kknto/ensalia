import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCaptureObject } from "@/lib/storage/r2-or-local";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const record = await prisma.capturaHojaCampo.findUnique({
    where: { id },
    select: { rutaObjeto: true, mimeType: true },
  });

  if (!record) {
    return Response.json({ error: "Captura no encontrada" }, { status: 404 });
  }

  const obj = await getCaptureObject(record.rutaObjeto);
  if (!obj) {
    return Response.json({ error: "Imagen no encontrada en almacenamiento" }, { status: 404 });
  }

  return new Response(Buffer.from(obj.bytes), {
    headers: {
      "Content-Type": obj.contentType || record.mimeType,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
