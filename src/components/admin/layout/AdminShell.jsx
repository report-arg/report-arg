"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, Building2, Users, AlertCircle, Tag, MapPin, Globe } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import AppSidebar from "@/components/layout/AppSidebar";
import AdminNavbar from "./AdminNavbar";
import useSolicitudesPendientes from "@/hooks/admin/useSolicitudesPendientes";

const ADMIN_NAVIGATION = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/solicitudes", label: "Solicitudes", icon: Inbox },
  { href: "/admin/institutions", label: "Instituciones", icon: Building2 },
  { href: "/admin/users", label: "Usuarios", icon: Users },
  { href: "/admin/reclamos", label: "Supervisión", icon: AlertCircle },
  { href: "/admin/categories", label: "Categorías", icon: Tag },
  { href: "/admin/ciudades", label: "Ciudades", icon: MapPin },
];

const ADMIN_FOOTER_LINKS = [{ href: "/ciudadano", label: "Ver comunidad", icon: Globe }];

export default function AdminShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const solicitudesPendientes = useSolicitudesPendientes(pathname);

  // Protección reactiva ante degradación o cambio de rol en la sesión
  useEffect(() => {
    if (status === "authenticated" && session?.user?.role && session.user.role !== "admin") {
      router.replace(session.user.role === "institucion" ? "/institucion" : "/ciudadano");
    }
  }, [session, status, router]);

  const navigation = ADMIN_NAVIGATION.map((item) =>
    item.href === "/admin/solicitudes" ? { ...item, badge: solicitudesPendientes } : item
  );

  return (
    <AppShell
      sidebar={
        <AppSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          navigation={navigation}
          footerLinks={ADMIN_FOOTER_LINKS}
          subtitle="ADMINISTRACIÓN"
          logoHref="/admin"
        />
      }
      navbar={<AdminNavbar onOpenSidebar={() => setSidebarOpen(true)} />}
    >
      {children}
    </AppShell>
  );
}
