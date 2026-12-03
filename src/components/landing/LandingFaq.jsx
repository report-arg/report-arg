'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Reveal, SectionHeader } from '@/components/landing/LandingReveal';
import { FAQS } from '@/utils/landingData';

export default function LandingFaq() {
  const [open, setOpen] = useState(0);

  return (
    <section className="lnd-section lnd-section-alt" id="preguntas">
      <SectionHeader eyebrow="Preguntas frecuentes" title="Lo que conviene saber" />

      <Reveal className="lnd-faq">
        {FAQS.map(({ q, a }, i) => {
          const isOpen = open === i;
          return (
            <div key={q} className={`lnd-faq-item${isOpen ? ' is-open' : ''}`}>
              <h3>
                <Button
                  variant="ghost"
                  size="lg"
                  fullWidth
                  id={`lnd-faq-q-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`lnd-faq-a-${i}`}
                  className="lnd-faq-trigger"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  rightIcon={<ChevronDown size={20} aria-hidden className="lnd-faq-chevron" />}
                >
                  <span>{q}</span>
                </Button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`lnd-faq-a-${i}`}
                    role="region"
                    aria-labelledby={`lnd-faq-q-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="lnd-faq-answer"
                  >
                    <p>{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </Reveal>
    </section>
  );
}
