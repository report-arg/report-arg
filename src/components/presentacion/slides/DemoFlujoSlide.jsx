"use client";

import { useState } from "react";
import { ArrowRight, BarChart3, Building2, ClipboardList, PlayCircle } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { cerrarSesion } from "@/utils/cerrarSesion";
import { cn } from "@/utils/cn";
import SlideFrame, { SlideHeader, entrada } from "../SlideFrame";

const BLOQUES = [
  {
    numero: "Bloque 1",
    icono: Building2,
    tono: "primary",
    titulo: "Landing, Admin y Categorías",
    detalle: "Presentación pública, control de acceso por roles y administración de categorías activas y ordenadas.",
  },
  {
    numero: "Bloque 2",
    icono: ClipboardList,
    tono: "warning",
    titulo: "Ciudadano, Reclamos y Seguimiento",
    detalle: "Registro de reclamo en tiempo real, publicación de comunicados institucionales, comentarios y transición de estados.",
  },
  {
    numero: "Bloque 3",
    icono: BarChart3,
    tono: "success",
    titulo: "Asignación, Apoyos e Informes",
    detalle: "Enrutamiento por ciudad/categoría, adhesión ciudadana, bandeja operativa, métricas y exportación PDF.",
  },
];

const TILE = {
  primary: "bg-primary-subtle text-primary-fg",
  warning: "bg-warning-subtle text-warning",
  success: "bg-success-subtle text-success",
};

export default function DemoFlujoSlide(props) {
  const { activa } = props;
  const [saliendo, setSaliendo] = useState(false);

  const handleIrALanding = async () => {
    if (saliendo) return;
    setSaliendo(true);
    await cerrarSesion("/");
  };

  return (
    <SlideFrame {...props}>
      <SlideHeader
        activa={activa}
        antetitulo="Demostración en vivo"
        titulo="Continuamos con el flujo en la plataforma"
        bajada="Pasamos del análisis conceptual al recorrido completo de ReportARG funcionando en tiempo real."
      />

      <div className="flex flex-1 flex-col justify-center gap-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {BLOQUES.map(({ numero, icono: Icono, tono, titulo, detalle }, i) => (
            <Card key={numero} as="article" padding="none" className={cn("flex flex-col gap-3 p-5 md:p-6 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-floating", entrada(activa, 3 + i))}>
              <div className="flex items-center justify-between gap-2">
                <span className={cn("grid size-11 place-items-center rounded-control", TILE[tono])}>
                  <Icono size={22} aria-hidden="true" />
                </span>
                <Badge variant={tono} size="sm">{numero}</Badge>
              </div>
              <h3 className="text-heading text-fg">{titulo}</h3>
              <p className="text-body-sm text-fg-secondary leading-relaxed">{detalle}</p>
            </Card>
          ))}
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
