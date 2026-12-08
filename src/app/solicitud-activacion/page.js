"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { LogIn } from "lucide-react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import AppNavbar from "@/components/layout/AppNavbar";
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
  const roleName =
    role === "admin"
      ? "Administrador"
      : role === "institucion"
      ? "Institución"
      : "Ciudadano";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      {session?.user ? (
        <div className="sticky top-0 z-30">
          <AppNavbar
            showMenuButton={false}
            showBrand={true}
            showLocation={false}
            roleName={roleName}
            profileLink="/profile"
            notificationsLink={null}
          />
        </div>
      ) : (
        <PublicNavbar
          forceScrolled={true}
          rightContent={
            <Button
              href="/login"
              variant="primary"
              size="sm"
              leftIcon={<LogIn size={14} />}
            >
              Iniciar sesión
            </Button>
          }
        />
      )}

      <main
        className={`flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 pb-14 ${
          session?.user ? "pt-8 sm:pt-10" : "pt-24 sm:pt-28"
        }`}
      >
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
    </div>
  );
}
