import { Layers, ListChecks, Search, Workflow } from "lucide-react";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";
import SlideFrame, { SlideHeader, entrada } from "../SlideFrame";

const PILARES = [
  { icono: Search, titulo: "Relevamiento de necesidades", detalle: "Necesidades reales de comunicación local." },
  { icono: ListChecks, titulo: "Requerimientos funcionales y no funcionales", detalle: "Seguridad, roles y auditoría." },
  { icono: Workflow, titulo: "Estandarización del ciclo de vida del reclamo", detalle: "Creación → Asignación → Resolución → Métricas." },
];

export default function AnalisisSlide(props) {
  const { activa } = props;
  return (
    <SlideFrame {...props}>
      <SlideHeader activa={activa} antetitulo="Práctica Profesionalizante 1" titulo="Base de análisis y alcance" />

      <Card official padding="none" className={cn("flex items-center gap-4 p-5 md:px-7", entrada(activa, 2))}>
        <span className="grid size-12 shrink-0 place-items-center rounded-control bg-primary text-on-primary">
          <Layers size={24} aria-hidden="true" />
        </span>
        <p className="text-heading font-semibold text-fg">
          PP1 sentó las bases arquitectónicas: límites del sistema, reglas de negocio y el flujo de estados de cada reporte.
        </p>
      </Card>

      <div className="flex flex-1 flex-col justify-center">
        <ol className="relative grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-10">
          <span
            className={cn(
              "absolute inset-x-[16.6%] top-7 hidden h-0.5 origin-left bg-linear-to-r from-primary to-info-border transition-transform duration-700 delay-300 md:block",
              activa ? "scale-x-100" : "scale-x-0"
            )}
            aria-hidden="true"
          />
          {PILARES.map(({ icono: Icono, titulo, detalle }, i) => (
            <li key={titulo} className={cn("relative flex gap-4 md:flex-col md:items-center md:text-center", entrada(activa, 3 + i))}>
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary text-on-primary ring-8 ring-bg">
                <Icono size={26} aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-heading text-fg text-balance">{titulo}</h3>
                <p className="text-body text-fg-secondary text-balance">{detalle}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </SlideFrame>
  );
}
