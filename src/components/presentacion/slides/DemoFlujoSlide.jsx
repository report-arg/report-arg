"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowRight, PlayCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import { cerrarSesion } from "@/utils/cerrarSesion";
import { cn } from "@/utils/cn";
import ReclamoDemoEscena, { GUION } from "../ReclamoDemoEscena";
import SlideFrame, { SlideHeader, entrada } from "../SlideFrame";

const PASO_MS = 2200;
// Dos pasos extra para sostener el estado final antes de volver a empezar.
const CICLO = GUION.length + 2;

export default function DemoFlujoSlide(props) {
  const { activa } = props;
  const reducido = useReducedMotion();
  const [paso, setPaso] = useState(0);
  const [saliendo, setSaliendo] = useState(false);

  // Al llegar a la diapositiva la escena arranca de cero y se repite sola mientras esté activa.
  useEffect(() => {
    if (!activa) return undefined;
    setPaso(reducido ? GUION.length - 1 : 0);
    if (reducido) return undefined;
    const id = setInterval(() => setPaso((p) => (p + 1) % CICLO), PASO_MS);
    return () => clearInterval(id);
  }, [activa, reducido]);

  // Al volver con "atrás", el navegador restaura la página desde su caché con el botón aún cargando.
  useEffect(() => {
    const alMostrar = (e) => { if (e.persisted) setSaliendo(false); };
    window.addEventListener("pageshow", alMostrar);
    return () => window.removeEventListener("pageshow", alMostrar);
  }, []);

  const handleIrALanding = async () => {
    if (saliendo) return;
    setSaliendo(true);
    await cerrarSesion("/");
  };

  return (
    <SlideFrame {...props}>
      <SlideHeader activa={activa} antetitulo="Demostración en vivo" titulo="Continuamos con el flujo en la plataforma" />

      <div className="flex flex-1 flex-col justify-center gap-6">
        <div className={entrada(activa, 3) || undefined}>
          <ReclamoDemoEscena paso={Math.min(paso, GUION.length - 1)} />
        </div>

        <div className={cn("flex flex-col items-start justify-between gap-4 rounded-card bg-nav-bg p-5 text-nav-fg sm:flex-row sm:items-center md:px-7", entrada(activa, 5))}>
          <div className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-control bg-primary text-on-primary">
              <PlayCircle size={24} aria-hidden="true" />
            </span>
            <div>
              <p className="text-heading font-bold text-nav-fg">Todo listo para comenzar</p>
              <p className="text-body-sm text-nav-fg-muted">Cerramos la vista previa y abrimos la portada pública sin sesión iniciada.</p>
            </div>
          </div>
          <Button
            variant="primary"
            size="lg"
            loading={saliendo}
            loadingText="Abriendo portada..."
            rightIcon={<ArrowRight size={18} />}
            onClick={handleIrALanding}
            className="w-full sm:w-auto"
          >
            Ir a ReportARG
          </Button>
        </div>
      </div>
    </SlideFrame>
  );
}
