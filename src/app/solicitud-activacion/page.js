"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogOut, LayoutDashboard, LogIn } from "lucide-react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import Button from "@/components/ui/Button";
import EstadoCiudadSolicitudView from "@/components/ciudades/EstadoCiudadSolicitudView";

function SolicitudActivacionContent() {
  const searchParams = useSearchParams();
  const ciudad = searchParams.get("ciudad") || "";
  const provincia = searchParams.get("provincia") || "";

  return (
    <EstadoCiudadSolicitudView
      initialCiudad={ciudad}
      initialProvincia={provincia}
    />
  );
}

export default function SolicitudActivacionPage() {
  const { data: session } = useSession();
  const role = session?.user?.role || null;
  const panelHref =
    role === "admin"
      ? "/admin"
      : role === "institucion"
      ? "/institucion"
      : "/ciudadano";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <PublicNavbar
        forceScrolled={true}
        rightContent={
          session?.user ? (
            <div className="flex items-center gap-2">
              <Button
                href={panelHref}
                variant="outline"
                size="sm"
                leftIcon={<LayoutDashboard size={14} />}
              >
                Mi panel
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<LogOut size={14} />}
                onClick={async () => {
                  await signOut({ redirect: false });
                  window.location.href = "/login";
                }}
              >
                Salir
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                href="/login"
                variant="primary"
                size="sm"
                leftIcon={<LogIn size={14} />}
              >
                Iniciar sesión
              </Button>
            </div>
          )
        }
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-14">
        <Suspense
          fallback={
            <div className="rounded-2xl bg-surface border border-border-subtle p-10 flex justify-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <SolicitudActivacionContent />
        </Suspense>
      </main>

      <footer className="border-t border-border-subtle bg-surface/80 py-4 px-4 text-center text-xs text-text-muted">
        ReportARG · Plataforma de participación ciudadana e instituciones locales
      </footer>
    </div>
  );
}

