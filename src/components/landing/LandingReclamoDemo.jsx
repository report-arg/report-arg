'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { MapPin, Users } from 'lucide-react';
import { LightingIcon } from '@/components/brand/icons';
import ReclamoStatusBadge from '@/components/reclamos/ReclamoStatusBadge';
import ReclamoVisibilityBadge from '@/components/reclamos/ReclamoVisibilityBadge';
import { PASOS_PROGRESO, getEstadoConfig } from '@/utils/reclamoStatus';

const STEP_MS = 2400;

/** Tarjeta ilustrativa que recorre los estados reales del ciclo de un reclamo. */
export default function LandingReclamoDemo() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    // Con movimiento reducido se muestra un estado fijo intermedio tras hidratar.
    if (reduce) {
      setTick(2);
      return undefined;
    }
    if (!inView) return undefined;
    const id = setInterval(() => setTick((s) => (s + 1) % PASOS_PROGRESO.length), STEP_MS);
    return () => clearInterval(id);
  }, [reduce, inView]);

  const step = tick;
  const estado = PASOS_PROGRESO[step];
  const progress = (step + 1) / PASOS_PROGRESO.length;

  return (
    <div ref={ref} className="lnd-demo" aria-hidden="true">
      <div className="lnd-demo-card">
        <div className="lnd-demo-head">
          <span className="lnd-demo-cat"><LightingIcon size={18} ariaHidden /> Alumbrado público</span>
          <span className="lnd-demo-tag">Ejemplo</span>
        </div>

        <h3 className="lnd-demo-title">Luminaria apagada en la esquina de la plaza</h3>
        <p className="lnd-demo-meta"><MapPin size={14} /> Ubicación cargada en el mapa</p>

        <div className="lnd-demo-badges">
          <motion.span key={estado} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }}>
            <ReclamoStatusBadge estado={estado} />
          </motion.span>
          <ReclamoVisibilityBadge visibilidad="publico" />
        </div>

        <div className="lnd-demo-track">
          <motion.div
            className="lnd-demo-track-fill"
            style={{ background: getEstadoConfig(estado).text }}
            initial={false}
            animate={{ scaleX: progress }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>

        <ol className="lnd-demo-steps">
          {PASOS_PROGRESO.map((p, i) => (
            <li key={p} className={i <= step ? 'is-done' : ''}>
              <span className="lnd-demo-dot" />
              {p}
            </li>
          ))}
        </ol>

        <div className="lnd-demo-foot">
          <Users size={14} /> 12 vecinos indicaron “A mí también me pasa”
        </div>
      </div>
    </div>
  );
}
