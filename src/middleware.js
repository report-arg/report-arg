import { NextResponse } from "next/server";

import { getToken } from "next-auth/jwt";
import { getHomeByRole } from "@/utils/authRedirect";

const GUEST_ONLY_PATHS = ["/auth", "/login", "/register"];

function isGuestOnlyPath(pathname) {
  return GUEST_ONLY_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function middleware(request) {
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error("[SEGURIDAD CRÍTICA] NEXTAUTH_SECRET no está configurada en entorno de producción. Denegando acceso a rutas protegidas.");
      return new NextResponse(
        JSON.stringify({ error: "Configuración de seguridad del servidor inválida." }),
        { status: 500, headers: { "content-type": "application/json" } }
      );
    }
    console.warn("[SEGURIDAD] NEXTAUTH_SECRET no está configurada en el entorno.");
  }

  const token = await getToken({ req: request, secret });
  const { pathname } = request.nextUrl;
  const isRefreshFailed = token?.error === "RefreshAccessTokenError";
  const hasValidSession = Boolean(token && !isRefreshFailed);

  // Rutas exclusivas para usuarios no autenticados (redirige si hay sesión válida sin error)
  if (isGuestOnlyPath(pathname)) {
    if (hasValidSession && !request.nextUrl.searchParams?.has("error")) {
      return NextResponse.redirect(
        new URL(
          getHomeByRole(token.role, { ciudadActiva: token.ciudadActiva }),
          request.url
        )
      );
    }
    return NextResponse.next();
  }

  if (!hasValidSession) {
    const loginUrl = new URL("/login", request.url);
    if (isRefreshFailed) {
      loginUrl.searchParams.set("error", "SessionExpired");
    }
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Verificación de rol para rutas de administración y la presentación interna
  if ((pathname.startsWith("/admin") || pathname === "/presentacion") && token.role !== "admin") {
    return NextResponse.redirect(new URL("/ciudadano", request.url));
  }

  // Verificación de rol para rutas de institución
  if (pathname.startsWith("/institucion") && token.role !== "institucion") {
    return NextResponse.redirect(new URL("/ciudadano", request.url));
  }

  // Redirigir a las instituciones que intenten entrar al feed ciudadano
  if (pathname.startsWith("/ciudadano") && token.role === "institucion") {
    return NextResponse.redirect(new URL("/institucion", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/presentacion",
    "/institucion/:path*",
    "/ciudadano/:path*",
    "/profile",
    "/auth",
    "/login",
    "/register/:path*",
  ],
};