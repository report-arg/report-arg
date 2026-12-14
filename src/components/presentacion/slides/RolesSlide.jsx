import { Building2, Check, ShieldCheck, UserRound } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { cn } from "@/utils/cn";
import SlideFrame, { SlideHeader, entrada } from "../SlideFrame";

const ROLES = [
  {
    nombre: "Ciudadano",
    icono: UserRound,
    tile: "bg-primary-subtle text-primary-fg",
    capacidades: ["Registro y perfil personal", "Creación geolocalizada de reclamos", "Seguimiento del estado en tiempo real", "Consulta de comunicados oficiales"],
  },
  {
    nombre: "Institución",
    etiqueta: "Cuenta verificada",
    icono: Building2,
    tile: "bg-success-subtle text-success",
    capacidades: ["Bandeja de reclamos asignados", "Actualización de estados con evidencia", "Publicación de avisos comunitarios", "Informes de gestión"],
  },
  {
    nombre: "Administrador",
    icono: ShieldCheck,
    tile: "bg-nav-bg text-nav-fg",
    capacidades: ["Gobernanza de la plataforma", "Validación y alta de cuentas institucionales", "Gestión de categorías y catálogo", "Auditoría general"],
  },
];

export default function RolesSlide(props) {
  const { activa } = props;
  return (
    <SlideFrame {...props}>
      <SlideHeader
        activa={activa}
        antetitulo="Actores y roles"
        titulo="Un ecosistema diseñado para tres roles clave"
        bajada="Permisos y funcionalidades delimitadas para garantizar orden y confianza."
      />
      <div className="flex flex-1 flex-col justify-center">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {ROLES.map(({ nombre, etiqueta, icono: Icono, tile, capacidades }, i) => (
            <Card key={nombre} as="article" padding="none" className={cn("flex flex-col gap-4 p-5 md:p-7 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-floating", entrada(activa, 3 + i))}>
              <div className="flex items-center gap-3.5">
                <span className={cn("grid size-12 shrink-0 place-items-center rounded-control", tile)}>
                  <Icono size={24} aria-hidden="true" />
                </span>
                <div className="flex flex-col items-start gap-1">
                  <h3 className="text-title text-fg">{nombre}</h3>
                  {etiqueta && <Badge variant="success" size="sm">{etiqueta}</Badge>}
                </div>
              </div>
              <ul className="flex flex-col gap-3 border-t border-border pt-4">
                {capacidades.map((capacidad) => (
                  <li key={capacidad} className="flex gap-2.5 text-body text-fg-secondary">
                    <Check size={18} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
                    {capacidad}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </SlideFrame>
  );
}
