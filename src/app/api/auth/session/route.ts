import { NextRequest } from "next/server";
import { INTERNAL_ACCESS_COOKIE, verifySessionToken } from "@/lib/session";

export async function GET(request: NextRequest) {
  const secret = process.env.INTERNAL_ACCESS_SECRET;
  const token = request.cookies.get(INTERNAL_ACCESS_COOKIE)?.value;
  const session = await verifySessionToken(token, secret);
  if (!session) {
    return Response.json({ rol: "ADMIN", label: "Local", local: !secret });
  }
  return Response.json({ rol: session.rol, label: session.label ?? "Usuario", local: false });
}
