"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { X, LogOut, Lock } from "lucide-react";
import Image from "next/image";

export default function AppSidebar({
  open = false,
  onClose = () => { },
  navigation = [],
  footerLinks = [],
  logoHref = "/ciudadano",
  subtitle = "EXPERIENCIA CIUDADANA",
  ctaNode = null,
}) {
  const pathname = usePathname();

  return (
    <>
      <div
        className={`home-sidebar-overlay ${open ? "open" : ""}`}
        onClick={onClose}
      />

      <aside className={`home-sidebar ${open ? "open" : ""}`}>
        <div className="home-sidebar-logo">
          <Link href={logoHref} onClick={onClose} style={{ textDecoration: "none", display: "inline-block" }}>
            <Image
              src="/logo.png"
              alt="ReportARG"
              width={1920}
              height={1080}
              style={{ objectFit: "contain", width: "125px", height: "auto" }}
              loading="eager"
            />
            {subtitle && (
              <p className="home-sidebar-logo-sub" style={{ marginTop: 4 }}>{subtitle}</p>
            )}
          </Link>
          <button className="home-sidebar-close-btn" onClick={onClose} aria-label="Cerrar menú">
            <X size={20} />
          </button>
        </div>

        {/* CTA Opcional (Reportar problema, Crear comunicado, etc) */}
        {ctaNode && (
          <div style={{ padding: "12px 16px 4px" }}>
            {ctaNode}
          </div>
        )}

        <nav className="home-sidebar-nav mt-2">
          {navigation.map(({ href, label, icon: Icon, disabled, disabledReason }) => {
            if (disabled) {
              const textoTooltip = disabledReason || "Pendiente de verificación";
              return (
                <span
                  key={href}
                  role="link"
                  aria-disabled="true"
                  title={textoTooltip}
                  className="home-nav-item opacity-45 cursor-not-allowed select-none"
                >
                  {Icon && <Icon size={18} className="home-nav-icon" />}
                  <span className="flex-1">{label}</span>
                  <Lock size={13} className="opacity-70 shrink-0" />
                </span>
              );
            }

            return (
              <Link
                key={href}
                href={href}
                className={`home-nav-item ${pathname === href ? "active" : ""}`}
                onClick={onClose}
              >
                {Icon && <Icon size={18} className="home-nav-icon" />}
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="home-sidebar-footer">
          {footerLinks.map(({ href, label, icon: Icon }) => {
            const isAdminLink = href === "/admin";
            return (
              <Link
                key={href}
                href={href}
                className={`home-nav-item ${isAdminLink ? "!text-primary font-bold bg-primary/10 hover:bg-primary/20 border border-primary/20" : ""}`}
                onClick={onClose}
              >
                {Icon && <Icon size={18} className={`home-nav-icon ${isAdminLink ? "!text-primary" : ""}`} />}
                {label}
              </Link>
            );
          })}
          <button
            className="home-nav-item"
            onClick={async () => {
              await signOut({ redirect: false });
              window.location.href = "/login";
            }}
          >
            <LogOut size={18} className="home-nav-icon" />
            Cerrar Sesión
          </button>
        </div>
      </aside>
    </>
  );
}
