'use client';

import { useSession } from 'next-auth/react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import Button from '@/components/ui/Button';
import LandingReclamoDemo from '@/components/landing/LandingReclamoDemo';
import { HERO_HIGHLIGHTS } from '@/utils/landingData';

const EASE = [0.22, 1, 0.36, 1];
const item = (delay) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: EASE, delay },
});

function getPanelHref(role) {
  if (role === 'admin') return '/admin';
  if (role === 'institucion') return '/institucion';
  return '/ciudadano';
}

export default function LandingHero() {
  const { data: session, status } = useSession();
  const isAuthenticated = status === 'authenticated' && Boolean(session?.user);
  const panelHref = getPanelHref(session?.user?.role);

  return (
    <section className="lnd-hero" aria-labelledby="lnd-hero-title">
      <div className="lnd-hero-inner">
        <div className="lnd-hero-copy">
          <motion.span className="lnd-hero-eyebrow" {...item(0)}>
            Participación ciudadana en Argentina
          </motion.span>

          <motion.h1 id="lnd-hero-title" className="lnd-hero-title" {...item(0.08)}>
            Reportá lo que pasa en tu ciudad y <em>seguilo hasta su resolución.</em>
          </motion.h1>

          <motion.p className="lnd-hero-sub" {...item(0.16)}>
            ReportARG conecta a ciudadanos e instituciones en un mismo lugar:
            reclamos con trazabilidad, comunicados oficiales y gestión institucional por ciudad y categoría.
          </motion.p>

          <motion.div className="lnd-hero-actions" {...item(0.24)}>
            {isAuthenticated ? (
              <Button href={panelHref} size="lg" className="lnd-cta lnd-cta--accent" rightIcon={<ArrowRight size={18} aria-hidden />}>
                Ir a mi panel
              </Button>
            ) : (
              <>
                <Button href="/auth" size="lg" className="lnd-cta lnd-cta--accent" rightIcon={<ArrowRight size={18} aria-hidden />}>
                  Crear cuenta
                </Button>
                <Button href="/login" size="lg" className="lnd-cta lnd-cta--glass">
                  Iniciar sesión
                </Button>
              </>
            )}
          </motion.div>

          <motion.ul className="lnd-hero-highlights" {...item(0.32)}>
            {HERO_HIGHLIGHTS.map(({ Icon, label }) => (
              <li key={label}><Icon size={16} aria-hidden /> {label}</li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          className="lnd-hero-visual"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
        >
          <LandingReclamoDemo />
        </motion.div>
      </div>
    </section>
  );
}
