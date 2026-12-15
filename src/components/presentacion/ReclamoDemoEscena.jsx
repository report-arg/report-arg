import { Building2, MapPin } from "lucide-react";
import { LightingIcon, MeTooIcon } from "@/components/brand/icons";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import ReclamoProgress from "@/components/reclamos/ReclamoProgress";
import ReclamoStatusBadge from "@/components/reclamos/ReclamoStatusBadge";
import ReclamoVisibilityBadge from "@/components/reclamos/ReclamoVisibilityBadge";
import { cn } from "@/utils/cn";

const INSTITUCION = "Institución asignada";

// Guion ilustrativo: personas y cifras de ejemplo, no son datos reales.
export const GUION = [
  { actor: "Laura G.", texto: "creó el reclamo", estado: "Pendiente", apoyos: 0 },
  { actor: "Marcos P.", texto: "marcó «A mí también me pasa»", apoyos: 1 },
  { actor: "Sofía R.", texto: "marcó «A mí también me pasa»", apoyos: 2 },
  { actor: INSTITUCION, texto: "lo pasó a En revisión", estado: "En revisión" },
  { actor: "Diego M.", texto: "marcó «A mí también me pasa»", apoyos: 3 },
  { actor: INSTITUCION, texto: "lo pasó a En proceso", estado: "En proceso" },
  { actor: INSTITUCION, texto: "lo resolvió y adjuntó evidencia", estado: "Resuelto" },
];

const ultimo = (eventos, campo) => eventos.findLast((e) => e[campo] !== undefined)?.[campo];

function ActorAvatar({ actor }) {
  if (actor !== INSTITUCION) return <Avatar name={actor} size="sm" />;
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-nav-bg text-nav-fg" aria-hidden="true">
      <Building2 size={16} />
    </span>
  );
}

/** Reclamo de ejemplo que avanza por sus estados mientras vecinos e institución interactúan. */
export default function ReclamoDemoEscena({ paso }) {
  const eventos = GUION.slice(0, paso + 1);
  const estado = ultimo(eventos, "estado");
  const apoyos = ultimo(eventos, "apoyos");
  const quienes = eventos.filter((e) => e.apoyos > 0).map((e) => e.actor);
  const actual = eventos.at(-1);

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-6" aria-hidden="true">
      <Card padding="none" className="flex flex-col gap-4 p-5 shadow-raised md:p-6">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="primary" icon={<LightingIcon size={14} ariaHidden />}>Alumbrado público</Badge>
          <span key={estado} className="animate-in fade-in zoom-in-95 duration-300">
            <ReclamoStatusBadge estado={estado} />
          </span>
        </div>
        <div>
          <h3 className="text-heading text-fg">Luminaria apagada en la esquina de la plaza</h3>
          <p className="mt-1 flex items-center gap-1.5 text-caption text-fg-muted">
            <MapPin size={14} /> Barrio Centro · <ReclamoVisibilityBadge visibilidad="publico" />
          </p>
        </div>
        <ReclamoProgress estado={estado} />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <span
            key={apoyos}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-control border px-4 text-label",
              apoyos > 0 ? "border-info-border bg-primary-subtle text-primary-fg" : "border-border bg-surface text-fg-secondary",
              apoyos > 0 && "animate-in zoom-in-95 duration-300"
            )}
          >
            <MeTooIcon size={18} ariaHidden /> A mí también me pasa · {apoyos}
          </span>
          <div className="flex -space-x-2">
            {quienes.map((nombre) => (
              <Avatar key={nombre} name={nombre} size="sm" className="ring-2 ring-surface animate-in fade-in zoom-in-95 duration-300" />
            ))}
          </div>
        </div>
      </Card>

      <Card padding="none" className="flex flex-col gap-3 p-5 md:p-6">
        <p className="flex items-center gap-2 text-label text-fg-muted">
          <span className="size-2 rounded-full bg-success-solid" /> Actividad del reclamo
          <span className="ml-auto text-micro text-fg-muted">Ejemplo ilustrativo</span>
        </p>
        <ol className="flex flex-col gap-3">
          {eventos.slice(-4).reverse().map((e) => (
            <li
              key={GUION.indexOf(e)}
              className={cn("flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300", e !== actual && "opacity-60")}
            >
              <ActorAvatar actor={e.actor} />
              <p className="text-body-sm text-fg-secondary">
                <strong className="font-semibold text-fg">{e.actor}</strong> {e.texto}
              </p>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
