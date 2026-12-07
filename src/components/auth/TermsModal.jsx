'use client';

import { FileText } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

const SECTIONS = [
  {
    title: '1. Objeto de la plataforma',
    body: 'ReportARG es una plataforma de participación ciudadana que conecta a vecinos e instituciones para reportar incidencias de infraestructura o servicios públicos y difundir comunicados oficiales por localidad.',
  },
  {
    title: '2. Registro y veracidad de datos',
    body: 'Al crear una cuenta te comprometés a brindar datos reales y declarar tu localidad de residencia o sede verdadera. Toda cuenta nueva requiere confirmar su correo electrónico antes de operar.',
  },
  {
    title: '3. Cuentas institucionales',
    body: 'El registro como institución no otorga habilitación automática. Toda cuenta institucional permanece pendiente hasta ser verificada por la administración de ReportARG.',
  },
  {
    title: '4. Uso responsable y trazabilidad',
    body: 'Los reclamos pueden publicarse como públicos o privados según tu elección y conservan un historial inmutable de cambios de estado. No está permitido publicar contenido falso, ofensivo, ilegal o ajeno al propósito de la plataforma.',
  },
  {
    title: '5. Privacidad y baja de cuenta',
    body: 'Tus datos personales se utilizan únicamente para el funcionamiento de ReportARG y la gestión territorial de reportes. Las cuentas pueden ser inhabilitadas lógicamente por incumplimiento o gestión administrativa preservando la integridad del historial.',
  },
];

export default function TermsModal({ isOpen, onClose, onAccept }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Términos y Condiciones de Uso"
      description="Condiciones generales para ciudadanos e instituciones en ReportARG."
      icon={<FileText size={20} />}
      maxWidth="lg"
    >
      <div className="space-y-4 text-xs sm:text-sm text-text-secondary leading-relaxed">
        {SECTIONS.map((section) => (
          <section key={section.title} className="space-y-1">
            <h3 className="font-bold text-text-primary text-xs sm:text-sm">
              {section.title}
            </h3>
            <p>{section.body}</p>
          </section>
        ))}

        <div className="pt-4 border-t border-border-subtle flex flex-col-reverse sm:flex-row justify-end gap-2">
          <Button variant="outline" size="md" onClick={onClose}>
            Cerrar
          </Button>
          {onAccept && (
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                onAccept();
                onClose();
              }}
            >
              Aceptar términos
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

