'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import PublicNavbar from '@/components/layout/PublicNavbar';
import { NAV_LINKS } from '@/utils/landingData';

function getPanelHref(role) {
  if (role === 'admin') return '/admin';
  if (role === 'institucion') return '/institucion';
  return '/ciudadano';
}

export default function LandingNav() {
  const [open, setOpen] = useState(false);
  const { data: session, status } = useSession();
  const isAuthenticated = status === 'authenticated' && Boolean(session?.user);
  const panelHref = getPanelHref(session?.user?.role);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <PublicNavbar
      forceScrolled={open}
      centerContent={
        <nav aria-label="Secciones" className="lnd-nav-links">
          {NAV_LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
      }
      rightContent={
        <>
          {isAuthenticated ? (
            <Button href={panelHref} size="lg" rightIcon={<ArrowRight size={16} aria-hidden />}>
              Ir a mi panel
            </Button>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="lg" className="lnd-nav-login">Iniciar sesión</Button>
              <Button href="/auth" size="lg">Crear cuenta</Button>
            </>
          )}
          <Button
            size="icon"
            variant="ghost"
            className="lnd-nav-toggle"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            aria-controls="lnd-mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </Button>
        </>
      }
      mobileMenu={
        <AnimatePresence>
          {open && (
            <motion.nav
              id="lnd-mobile-menu"
              aria-label="Secciones"
              className="lnd-mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {NAV_LINKS.map((l) => <a key={l.href} href={l.href} onClick={close}>{l.label}</a>)}
              {!isAuthenticated && (
                <Button
                  href="/login"
                  variant="secondary"
                  size="lg"
                  fullWidth
                  className="lnd-mobile-login"
                  onClick={close}
                >
                  Iniciar sesión
                </Button>
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      }
    />
  );
}
