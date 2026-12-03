'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import { NAV_LINKS } from '@/utils/landingData';

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`lnd-nav${scrolled || open ? ' is-scrolled' : ''}`}>
      <div className="lnd-nav-inner">
        <Link href="/" className="lnd-nav-logo" aria-label="ReportARG, inicio">
          <img src="/logo.png" alt="ReportARG" />
        </Link>

        <nav aria-label="Secciones" className="lnd-nav-links">
          {NAV_LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>

        <div className="lnd-nav-actions">
          <Button href="/login" variant="ghost" size="lg" className="lnd-nav-login">Iniciar sesión</Button>
          <Button href="/auth" size="lg">Crear cuenta</Button>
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
        </div>
      </div>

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
            <Button href="/login" variant="secondary" size="lg" fullWidth onClick={close}>Iniciar sesión</Button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
