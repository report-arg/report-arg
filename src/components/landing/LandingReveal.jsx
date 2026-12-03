'use client';

import { motion, MotionConfig } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1];

/** Respeta prefers-reduced-motion en toda la landing (desactiva transformaciones). */
export function LandingMotion({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Entrada suave al hacer scroll; se ejecuta una sola vez por elemento. */
export function Reveal({ as = 'div', delay = 0, y = 18, children, ...rest }) {
  const Component = motion[as];
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Component>
  );
}

export function SectionHeader({ eyebrow, title, subtitle, light = false }) {
  return (
    <Reveal className={`lnd-section-header${light ? ' is-light' : ''}`}>
      {eyebrow && <span className="lnd-eyebrow">{eyebrow}</span>}
      <h2 className="lnd-section-title">{title}</h2>
      {subtitle && <p className="lnd-section-sub">{subtitle}</p>}
    </Reveal>
  );
}
