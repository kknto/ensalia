import { NextRequest, NextResponse } from "next/server";
import { INTERNAL_ACCESS_COOKIE, verifySessionToken } from "@/lib/session";

const PUBLIC_PATHS = ["/api/health", "/api/auth/verify-code", "/icon.svg", "/manifest.json", "/favicon.ico"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next/") ||
    PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  ) {
    return NextResponse.next();
  }

  const host = request.headers.get("host") || "";
  const isLocalHost = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  const secret = process.env.INTERNAL_ACCESS_SECRET;

  // En instalación local de escritorio (127.0.0.1) sin secreto configurado, no bloquear operación local.
  if (isLocalHost && !secret) {
    return NextResponse.next();
  }

  const token = request.cookies.get(INTERNAL_ACCESS_COOKIE)?.value;
  const session = await verifySessionToken(token, secret);

  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Sesión requerida. Inicia sesión en labsico.tech/accesos" },
        { status: 401 }
      );
    }
    return NextResponse.redirect("https://labsico.tech/accesos", 307);
  }

  if (pathname.startsWith("/api/admin/") && session.rol !== "ADMIN") {
    return NextResponse.json({ error: "Requiere rol Administrador." }, { status: 403 });
  }

  if (
    session.rol === "TECNICO" &&
    pathname !== "/" &&
    !pathname.startsWith("/api/auth/session") &&
    !pathname.startsWith("/api/tecnico/") &&
    !pathname.startsWith("/api/capturas") &&
    !(pathname === "/api/obras" && request.method === "GET")
  ) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Acceso restringido al módulo de campo." }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/", request.url), 307);
  }

  if (
    session.rol === "LECTURA_CLIENTE" &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(request.method)
  ) {
    return NextResponse.json({ error: "Tu rol es de solo lectura." }, { status: 403 });
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-labsico-role");
  requestHeaders.delete("x-labsico-label");
  requestHeaders.set("x-labsico-role", session.rol);
  if (session.label) {
    requestHeaders.set("x-labsico-label", session.label);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
