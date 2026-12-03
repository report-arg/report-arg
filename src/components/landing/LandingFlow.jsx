'use client';

import { motion } from 'motion/react';
import ReclamoStatusBadge from '@/components/reclamos/ReclamoStatusBadge';
import { Reveal, SectionHeader } from '@/components/landing/LandingReveal';
import { FLOW_STEPS } from '@/utils/landingData';
import { PASOS_PROGRESO } from '@/utils/reclamoStatus';

export default function LandingFlow() {
  return (
    <section className="lnd-section" id="como-funciona">
      <SectionHeader
        eyebrow="Cómo funciona"
        title="El recorrido de un reclamo"
        subtitle="Desde que lo cargás hasta su resolución, cada paso queda registrado y a la vista."
      />

      <ol className="lnd-flow">
        <motion.span
          className="lnd-flow-line"
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.1, ease: 'easeInOut' }}
        />
        {FLOW_STEPS.map(({ Icon, title, desc }, i) => (
          <Reveal as="li" key={title} delay={i * 0.12} className="lnd-flow-step">
            <span className="lnd-flow-icon"><Icon size={24} aria-hidden /></span>
            <span className="lnd-flow-num">Paso {i + 1}</span>
            <h3>{title}</h3>
            <p>{desc}</p>
          </Reveal>
        ))}
      </ol>

      <Reveal className="lnd-flow-states" delay={0.2}>
        <span className="lnd-flow-states-label">Estados del reclamo</span>
        <div className="lnd-flow-states-row">
          {PASOS_PROGRESO.map((estado, i) => (
            <span key={estado} className="lnd-flow-state">
              <ReclamoStatusBadge estado={estado} />
              {i < PASOS_PROGRESO.length - 1 && <span className="lnd-flow-arrow" aria-hidden="true">→</span>}
            </span>
          ))}
        </div>
        <p className="lnd-flow-states-note">
          Un reclamo también puede quedar <ReclamoStatusBadge estado="Cancelado" />. Podés editarlo o cancelarlo mientras esté Pendiente.
        </p>
      </Reveal>
    </section>
  );
}
