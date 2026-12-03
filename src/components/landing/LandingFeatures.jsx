'use client';

import { Reveal, SectionHeader } from '@/components/landing/LandingReveal';
import { CATEGORY_GROUPS, FEATURES } from '@/utils/landingData';

export default function LandingFeatures() {
  return (
    <section className="lnd-section" id="funcionalidades">
      <SectionHeader
        eyebrow="Funcionalidades"
        title="Información clara para toda la comunidad"
        subtitle="Reclamos, comunicados oficiales y herramientas de seguimiento organizados por ciudad y categoría."
      />

      <div className="lnd-features">
        {FEATURES.map(({ Icon, title, desc }, i) => (
          <Reveal key={title} delay={(i % 3) * 0.08} className="lnd-feature-card">
            <span className="lnd-feature-icon"><Icon size={22} aria-hidden /></span>
            <h3>{title}</h3>
            <p>{desc}</p>
          </Reveal>
        ))}
      </div>

      <Reveal className="lnd-cats">
        {CATEGORY_GROUPS.map((group) => (
          <div key={group.title} className="lnd-cats-group">
            <h3>Categorías de {group.title.toLowerCase()}</h3>
            <ul>
              {group.items.map(({ code, name, component: Icon }) => (
                <li key={code} className="lnd-cat-pill"><Icon size={16} ariaHidden /> {name}</li>
              ))}
            </ul>
          </div>
        ))}
        <p className="lnd-cats-note">Ejemplos habituales. Las categorías las administra ReportARG y pueden variar según la ciudad.</p>
      </Reveal>
    </section>
  );
}
