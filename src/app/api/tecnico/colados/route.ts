import { prisma } from "@/lib/prisma";

export async function GET() {
  const colados = await prisma.colado.findMany({
    where: {
      estado: "ABIERTO",
      esSintetico: false,
    },
    orderBy: { fechaColado: "desc" },
    take: 50,
    select: {
      id: true,
      folio: true,
      fechaColado: true,
      cliente: true,
      obra: true,
      obraId: true,
      elemento: true,
      localizacion: true,
      numeroTomas: true,
      _count: {
        select: { muestras: true },
      },
    },
  });

  return Response.json({ colados });
}
