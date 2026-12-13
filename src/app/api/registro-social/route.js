import { NextResponse } from "next/server";
import { leerSocialPendiente } from "@/utils/socialPendiente";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const RUTAS_REGISTRO = {
  citizen: "/api/auth/register-citizen",
  institution: "/api/auth/register-institution",
};
const MENSAJE_VENCIDO = "La verificación con Google o Facebook venció. Volvé a elegir tu cuenta.";

// Datos para precargar el formulario (sin tokens)
export async function GET() {
  const pendiente = await leerSocialPendiente();
  if (!pendiente) return NextResponse.json({ error: MENSAJE_VENCIDO }, { status: 404 });
  const { provider, email, nombre, apellido } = pendiente;
  return NextResponse.json({ provider, email, nombre, apellido });
}

export async function POST(request) {
  const pendiente = await leerSocialPendiente();
  if (!pendiente) return NextResponse.json({ error: MENSAJE_VENCIDO }, { status: 401 });

  const { tipo, datos } = await request.json().catch(() => ({}));
  const ruta = RUTAS_REGISTRO[tipo];
  if (!ruta || !datos) return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });

  try {
    const response = await fetch(`${API_URL}${ruta}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...datos,
        email: pendiente.email,
        password: undefined,
        confirmPassword: undefined,
        social: {
          provider: pendiente.provider,
          idToken: pendiente.idToken || null,
          accessToken: pendiente.accessToken || null,
        },
      }),
    });
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { error: "No pudimos conectarnos con el servidor. Intentá nuevamente en unos instantes." },
      { status: 502 }
    );
  }
}
