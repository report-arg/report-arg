import { Building2, MessagesSquare, SearchX, Target } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";
import SlideFrame, { SlideHeader, entrada } from "../SlideFrame";

const PROBLEMAS = [
  {
    icono: MessagesSquare,
    tono: "warning",
    etiqueta: "Contexto barrial",
    titulo: "Canales dispersos",
    texto: "Los reclamos vecinales circulan por vías informales y fragmentadas, sin un punto único de contacto.",
  },
  {
    icono: SearchX,
    tono: "danger",
    etiqueta: "Punto crítico",
    titulo: "Pérdida de trazabilidad",
    texto: "Sin registro central, el reporte se diluye: el vecino no tiene comprobante ni ve el estado real de su solicitud.",
  },
  {
    icono: Building2,
    tono: "primary",
    etiqueta: "Gestión institucional",
    titulo: "Cuello de botella",
    texto: "Las entidades no pueden clasificar demandas, emitir avisos verificados ni medir sus tiempos de respuesta.",
  },
];

const TILE = {
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-subtle text-danger",
  primary: "bg-primary-subtle text-primary-fg",
};

export default function ProblemaSlide(props) {
  const { activa } = props;
  return (
    <SlideFrame {...props}>
      <SlideHeader
        activa={activa}
        antetitulo="El problema"
        titulo="¿Por qué nace ReportARG?"
        bajada="Del ruido en canales informales a la gestión ciudadana trazable."
      />
      <div className="flex flex-1 flex-col justify-center gap-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {PROBLEMAS.map(({ icono: Icono, tono, etiqueta, titulo, texto }, i) => (
            <Card key={titulo} as="article" padding="none" className={cn("flex flex-col gap-3 p-5 md:p-7 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-floating", entrada(activa, 3 + i))}>
              <span className={cn("grid size-12 place-items-center rounded-control", TILE[tono])}>
                <Icono size={24} aria-hidden="true" />
              </span>
              <Badge variant={tono} size="sm" className="self-start">{etiqueta}</Badge>
              <h3 className="text-heading text-fg">{titulo}</h3>
              <p className="text-body text-fg-secondary">{texto}</p>
            </Card>
          ))}
        </div>
        <div className={cn("flex flex-col items-start gap-4 rounded-card bg-primary p-5 text-on-primary sm:flex-row sm:items-center md:px-7", entrada(activa, 5))}>
          <span className="grid size-12 shrink-0 place-items-center rounded-control bg-on-primary/15">
            <Target size={24} aria-hidden="true" />
          </span>
          <p className="text-heading font-semibold">
            <strong className="font-extrabold">Nuestro objetivo:</strong> pasar de mensajes sueltos a un canal estructurado, transparente y con seguimiento en tiempo real.
          </p>
        </div>
      </div>
    </SlideFrame>
  );
}
