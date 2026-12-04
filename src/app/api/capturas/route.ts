import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { putCaptureObject } from "@/lib/storage/r2-or-local";

export async function GET(request: NextRequest) {
  const estado = new URL(request.url).searchParams.get("estado")?.trim();
  const where = estado && estado !== "TODAS" ? { estado } : {};

  const [rows, pendingCount] = await Promise.all([
    prisma.capturaHojaCampo.findMany({
      where,
      orderBy: { creadoEn: "desc" },
      take: 100,
    }),
    prisma.capturaHojaCampo.count({
      where: { estado: { in: ["PENDIENTE", "EN_REVISION", "OBSERVADA"] } },
    }),
  ]);

  return Response.json({ capturas: rows, pendingCount });
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return Response.json({ error: "Adjunta una fotografía válida." }, { status: 400 });
    }
    if (file.size > 12 * 1024 * 1024) {
      return Response.json({ error: "La imagen excede el límite de 12 MB." }, { status: 400 });
    }

    const obraId = (formData.get("obraId") as string | null)?.trim() || null;
    const coladoId = (formData.get("coladoId") as string | null)?.trim() || null;
    const clienteNombre = (formData.get("clienteNombre") as string | null)?.trim() || null;
    const obraNombre = (formData.get("obraNombre") as string | null)?.trim() || null;
    const fechaColadoRef = (formData.get("fechaColadoRef") as string | null)?.trim() || null;
    const notasCampo = (formData.get("notasCampo") as string | null)?.trim() || null;
    const subidoPorNombre =
      request.headers.get("x-labsico-label") ||
      request.headers.get("x-operator-name") ||
      "Técnico en campo";

    if (!obraId && !coladoId && (!clienteNombre || !obraNombre)) {
      return Response.json(
        { error: "Selecciona un colado/obra existente o captura Cliente y Obra." },
        { status: 400 }
      );
    }

    const mimeType = file.type && file.type.startsWith("image/") ? file.type : "image/jpeg";
    const ext = mimeType.includes("png") ? "png" : mimeType.includes("webp") ? "webp" : "jpg";
    const id = crypto.randomUUID();
    const rutaObjeto = `capturas/${new Date().toISOString().slice(0, 10)}/${id}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    await putCaptureObject(rutaObjeto, bytes, mimeType);

    const created = await prisma.capturaHojaCampo.create({
      data: {
        id,
        rutaObjeto,
        mimeType,
        tamanoBytes: bytes.byteLength,
        estado: "PENDIENTE",
        notasCampo,
        clienteNombre,
        obraNombre,
        fechaColadoRef,
        obraId,
        coladoId,
        subidoPorNombre,
      },
    });

    return Response.json({ captura: created }, { status: 201 });
  } catch (error) {
    console.error("Error al guardar captura de hoja de campo:", error);
    return Response.json({ error: "No se pudo guardar la fotografía." }, { status: 500 });
  }
}
