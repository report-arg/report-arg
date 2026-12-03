'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CircleCheck } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Reveal, SectionHeader } from '@/components/landing/LandingReveal';
import { ROLES } from '@/utils/landingData';

export default function LandingRoles() {
  const [active, setActive] = useState(0);
  const tabsRef = useRef([]);
  const role = ROLES[active];

  // Navegación por teclado del patrón WAI-ARIA Tabs (flechas, Inicio, Fin).
  const onKeyDown = (e) => {
    const keys = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: ROLES.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = (keys[e.key] + ROLES.length) % ROLES.length;
    setActive(next);
    tabsRef.current[next]?.focus();
  };

  return (
    <section className="lnd-section lnd-section-alt" id="roles">
      <SectionHeader
        eyebrow="Para quién"
        title="Una plataforma, dos experiencias"
        subtitle="Cada tipo de cuenta tiene su propio espacio y sus propios permisos, validados por el sistema."
      />

      <Reveal className="lnd-roles">
        <div role="tablist" aria-label="Tipos de cuenta" className="lnd-tabs" onKeyDown={onKeyDown}>
          {ROLES.map(({ id, label, Icon }, i) => (
            <Button
              key={id}
              ref={(el) => { tabsRef.current[i] = el; }}
              variant="ghost"
              size="lg"
              role="tab"
              id={`lnd-tab-${id}`}
              aria-selected={active === i}
              aria-controls={`lnd-panel-${id}`}
              tabIndex={active === i ? 0 : -1}
              className={`lnd-tab${active === i ? ' is-active' : ''}`}
              onClick={() => setActive(i)}
            >
              {active === i && <motion.span layoutId="lnd-tab-pill" className="lnd-tab-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span className="lnd-tab-label"><Icon size={18} aria-hidden /> {label}</span>
            </Button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={role.id}
            role="tabpanel"
            id={`lnd-panel-${role.id}`}
            aria-labelledby={`lnd-tab-${role.id}`}
            className="lnd-role-panel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <div className="lnd-role-intro">
              <span className="lnd-role-icon"><role.Icon size={26} aria-hidden /></span>
              <h3>{role.title}</h3>
              <p>{role.desc}</p>
              <Button href={role.cta.href} size="lg" className="lnd-cta" rightIcon={<ArrowRight size={18} aria-hidden />}>
                {role.cta.label}
              </Button>
            </div>

            <ul className="lnd-role-list">
              {role.items.map((text, i) => (
                <motion.li key={text} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i + 0.1, duration: 0.3 }}>
                  <CircleCheck size={20} aria-hidden /> <span>{text}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </Reveal>
    </section>
  );
}
