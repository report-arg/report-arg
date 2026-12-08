"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";

export default function AdminShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();

  // Protección reactiva ante degradación o cambio de rol en la sesión
  useEffect(() => {
    if (status === "authenticated" && session?.user?.role && session.user.role !== "admin") {
      const target = session.user.role === "institucion" ? "/institucion" : "/ciudadano";
      router.replace(target);
    }
  }, [session, status, router]);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-background flex font-sans antialiased text-text-primary">
      {/* Sidebar fijo / drawer mobile */}
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Contenedor principal con offset en desktop para el sidebar (w-64 = 16rem = pl-64) */}
      <div className="md:pl-64 flex flex-col flex-1 min-h-screen min-w-0 w-full">
        {/* Navbar superior unificada */}
        <AdminNavbar onOpenSidebar={() => setSidebarOpen(true)} />

        {/* Área de contenido central */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
