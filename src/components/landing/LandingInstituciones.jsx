'use client';

import { ArrowRight, Info } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Reveal, SectionHeader } from '@/components/landing/LandingReveal';
import { INST_FEATURES, INST_STEPS } from '@/utils/landingData';

export default function LandingInstituciones() {
  return (
    <section className="lnd-inst" id="instituciones">
      <div className="lnd-inst-inner">
        <div className="lnd-inst-copy">
          <SectionHeader
            light
            eyebrow="Para instituciones"
            title="Gestión de reclamos y análisis en un solo panel"
            subtitle="Municipios y organismos verificados reciben los reclamos de sus categorías, los gestionan con trazabilidad y analizan su desempeño por período."
          />

          <ol className="lnd-inst-steps">
            {INST_STEPS.map(({ Icon, title, desc }, i) => (
              <Reveal as="li" key={title} delay={i * 0.1} className="lnd-inst-step">
                <span className="lnd-inst-step-icon"><Icon size={20} aria-hidden /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={0.2}>
            <Button href="/register/institution" size="lg" className="lnd-cta lnd-cta--accent" rightIcon={<ArrowRight size={18} aria-hidden />}>
              Registrar mi institución
            </Button>
          </Reveal>
        </div>

        <Reveal className="lnd-inst-panel" delay={0.15}>
          <h3>Bandeja e informes institucionales</h3>
          <ul>
            {INST_FEATURES.map(({ Icon, label }) => (
              <li key={label}><span><Icon size={18} aria-hidden /></span>{label}</li>
            ))}
          </ul>
          <p className="lnd-inst-note">
            <Info size={16} aria-hidden />
            Registrarse no habilita capacidades automáticamente: la verificación, las capacidades y las categorías las autoriza la administración.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
