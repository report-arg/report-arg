import { Megaphone } from "lucide-react";
import Image from "next/image";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import ReclamoStatusBadge from "@/components/reclamos/ReclamoStatusBadge";
import { cn } from "@/utils/cn";
import SlideFrame, { entrada } from "../SlideFrame";

const METADATOS = [
  ["Integrantes", "Ana Valentina Vargas · Ludmila Mansilla · Julieta Landra"],
  ["Carrera", "Tecnicatura Superior en Desarrollo de Software"],
  ["Institución", "Instituto Superior Santo Domingo (ISSD)"],
];

// Muestra ilustrativa del recorrido de un reclamo (no son datos reales).
const RECORRIDO = [
  ["Pendiente", "Reclamo registrado", "Lun 09:12"],
  ["En revisión", "Asignado a la institución", "Lun 11:40"],
  ["En proceso", "Cuadrilla en camino", "Mar 08:05"],
];

export default function PortadaSlide(props) {
  const { activa } = props;
  return (
    <SlideFrame {...props} className="overflow-hidden bg-linear-to-br from-nav-bg to-topbar-bg text-nav-fg md:flex-row md:items-center md:gap-14">
      <div className="pointer-events-none absolute -top-40 right-0 size-[520px] rounded-full bg-primary/30 blur-3xl" aria-hidden="true" />

      <div className="relative flex flex-col md:flex-[1.25]">
        <Image src="/logo.png" alt="ReportARG" width={1920} height={1080} priority className={cn("h-auto w-[300px] md:w-[380px] object-contain", entrada(activa, 0))} />
        <p className={cn("mt-6 max-w-[30ch] text-heading md:text-[23px] font-medium text-nav-fg-muted", entrada(activa, 1))}>
          Un canal confiable que conecta a ciudadanos e instituciones para reportar, dar seguimiento y analizar la gestión local.
        </p>
        <dl className={cn("mt-10 grid grid-cols-1 gap-x-5 gap-y-1 border-t border-topbar-border pt-6 text-body-sm sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-y-2.5", entrada(activa, 2))}>
          {METADATOS.map(([termino, valor]) => (
            <div key={termino} className="contents">
              <dt className="font-semibold text-nav-fg-muted">{termino}</dt>
              <dd className="mb-2 font-semibold text-nav-fg sm:mb-0">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative flex flex-col gap-4 md:flex-1" aria-hidden="true">
        <Card padding="none" className={cn("p-6 shadow-floating", entrada(activa, 2))}>
          <div className="flex items-center justify-between gap-3">
            <Badge variant="primary">Alumbrado público</Badge>
            <ReclamoStatusBadge estado="En proceso" />
          </div>
          <h3 className="mt-3 text-heading text-fg">Luminaria apagada en la esquina de la plaza</h3>
          <p className="text-body-sm text-fg-muted">Reclamo público · Ciudad de Viale</p>
          <ul className="mt-5 flex flex-col gap-3 border-t border-border pt-4">
            {RECORRIDO.map(([estado, texto, hora], idx) => (
              <li
                key={estado}
                className={cn(
                  "flex items-center gap-3 text-body-sm font-semibold text-fg-secondary",
                  activa && "animate-in fade-in slide-in-from-left-3 duration-500",
                  idx === 0 && "[animation-delay:240ms]",
                  idx === 1 && "[animation-delay:380ms]",
                  idx === 2 && "[animation-delay:520ms]"
                )}
              >
                <ReclamoStatusBadge estado={estado} />
                <span className="truncate">{texto}</span>
                <span className="ml-auto whitespace-nowrap text-caption text-fg-muted">{hora}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card official padding="sm" className={cn("flex items-center gap-3 self-center shadow-floating transition-transform duration-200 hover:-translate-y-0.5", entrada(activa, 4))}>
          <span className="grid size-10 place-items-center rounded-control bg-primary text-on-primary">
            <Megaphone size={20} className="animate-pulse" />
          </span>
          <div>
            <p className="text-label text-fg">Comunicado oficial</p>
            <p className="text-caption text-fg-muted">Corte programado de agua · jueves</p>
          </div>
        </Card>
        <span className="self-center text-micro text-nav-fg-muted">Ejemplo ilustrativo</span>
      </div>
    </SlideFrame>
  );
}
