"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Megaphone,
  Calendar,
  Clock,
  ArrowRight,
  CheckCircle2,
  Building2,
  Globe,
  HeartHandshake,
} from "lucide-react";
import {
  KpiCard,
  Card,
  PageSection,
  Badge,
  Button,
  Avatar,
  Skeleton,
  ReclamoCardSkeleton,
} from "@/components/ui";
import { tiempoRelativo } from "@/utils/dateFormatters";
import { stripHtml } from "@/utils/richText";

const IDEAS_RAPIDAS = [
  {
    id: "jornada",
    titulo: "Aviso o jornada institucional",
    descripcion: "Inscripciones, actos, eventos o actividades abiertas a los vecinos.",
    Icon: Calendar,
  },
  {
    id: "horarios",
    titulo: "Horarios y atención",
    descripcion: "Cambios de turno, feriados, guardias o suspensión de actividades.",
    Icon: Clock,
  },
  {
    id: "campana",
    titulo: "Campaña o aviso comunitario",
    descripcion: "Colectas, prevención, recomendaciones o comunicados importantes.",
    Icon: HeartHandshake,
  },
];

const TREINTA_DIAS_MS = 30 * 24 * 60 * 60 * 1000;

export default function InstitucionComunicadosHome({
  comunicados = [],
  comunicadosCiudad = [],
  perfilInstitucion = null,
  puedePublicarComunicados = true,
  loading = false,
}) {
  const ciudadNombre = perfilInstitucion?.ciudad_activa || perfilInstitucion?.ciudad || "tu ciudad";
  const nombreInstitucion = perfilInstitucion?.nombre || "Tu institución";

  const publicadosMes = useMemo(() => {
    const ahora = Date.now();
    return comunicados.filter((c) => {
      const ms = c?.fecha_creacion ? new Date(c.fecha_creacion).getTime() : NaN;
      return Number.isFinite(ms) && ahora - ms <= TREINTA_DIAS_MS;
    }).length;
  }, [comunicados]);

  const ultimo = comunicados[0] || null;
  const anteriores = comunicados.slice(1, 4);

  const faltantesPerfil = useMemo(() => {
    if (!perfilInstitucion) return [];
    return [
      !perfilInstitucion.foto && "logo institucional",
      !perfilInstitucion.direccion && "dirección",
      !perfilInstitucion.telefono && "teléfono",
    ].filter(Boolean);
  }, [perfilInstitucion]);

  const otrosComunicadosCiudad = useMemo(() => {
    const idPropio = Number(perfilInstitucion?.id_institucion || 0);
    const ajenos = comunicadosCiudad.filter((i) => !idPropio || Number(i.id_institucion) !== idPropio);
    return (ajenos.length > 0 ? ajenos : comunicadosCiudad).slice(0, 3);
  }, [comunicadosCiudad, perfilInstitucion?.id_institucion]);

  return (
    <div className="space-y-8">
      <section aria-label="Resumen de difusión oficial" className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <KpiCard
          label="Comunicados publicados"
          value={comunicados.length}
          helper="Visibles para los vecinos"
          icon={<Megaphone size={16} />}
          tone="primary"
          loading={loading}
          href="/institucion/comunicados"
        />
        <KpiCard
          label="Publicados este mes"
          value={publicadosMes}
          helper="Últimos 30 días"
          icon={<Calendar size={16} />}
          tone="success"
          loading={loading}
          href="/institucion/comunicados"
        />
        <KpiCard
          label="Última difusión"
          value={ultimo?.fecha_creacion ? tiempoRelativo(ultimo.fecha_creacion) : "Sin avisos"}
          helper={ultimo ? ultimo.categoriaNombre || ultimo.categoria || "Comunicado oficial" : "Publicá tu primer comunicado"}
          icon={<Clock size={16} />}
          tone={ultimo ? "primary" : "neutral"}
          loading={loading}
        />
      </section>

      {loading && comunicados.length === 0 ? (
        <ReclamoCardSkeleton count={2} />
      ) : comunicados.length === 0 ? (
        <PageSection
          title={`Comenzá a difundir en ${ciudadNombre}`}
          description={`Tus comunicados aparecen en el feed público de ${ciudadNombre} con el sello de institución verificada.${
            puedePublicarComunicados ? " Elegí una idea rápida para empezar con un borrador editable:" : ""
          }`}
        >
          {puedePublicarComunicados && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
              {IDEAS_RAPIDAS.map(({ id, titulo, descripcion, Icon }) => (
                <Link
                  key={id}
                  href={`/institucion/comunicados/nuevo?plantilla=${id}`}
                  className="group flex flex-col justify-between gap-4 p-4 sm:p-5 rounded-card bg-surface border border-border hover:border-border-strong shadow-card transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  <div className="space-y-2.5">
                    <span className="w-10 h-10 rounded-control bg-primary-subtle text-primary-fg flex items-center justify-center" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <h3 className="text-heading-sm text-fg m-0 group-hover:text-primary-fg transition-colors">{titulo}</h3>
                    <p className="text-body-sm text-fg-secondary m-0">{descripcion}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-label text-primary-fg">
                    Usar plantilla
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </PageSection>
      ) : (
        <PageSection
          title={
            <span className="inline-flex items-center gap-2">
              <span>Tu cartelera oficial</span>
              <Badge variant="primary" size="sm">{comunicados.length}</Badge>
            </span>
          }
          description={`Avisos publicados por tu institución y visibles para los vecinos de ${ciudadNombre}.`}
          actions={
            <Link href="/institucion/comunicados" className="text-label text-primary-fg hover:underline">
              Ver todos &rarr;
            </Link>
          }
        >
          {ultimo && (
            <Card official padding="md">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                {typeof ultimo.imagen === "string" && /^(https?:\/\/|\/)/i.test(ultimo.imagen) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={ultimo.imagen}
                    alt={ultimo.titulo}
                    className="w-full sm:w-32 h-36 sm:h-24 rounded-control object-cover border border-border shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info" size="sm">
                      {ultimo.categoriaNombre || ultimo.categoria || "Comunicado oficial"}
                    </Badge>
                    <Badge variant="success" size="sm" icon={<CheckCircle2 size={11} />}>
                      Visible en {ciudadNombre}
                    </Badge>
                  </div>
                  <h3 className="text-heading-sm text-fg m-0">{ultimo.titulo}</h3>
                  {ultimo.descripcion && (
                    <p className="text-body-sm text-fg-secondary m-0 line-clamp-2">{stripHtml(ultimo.descripcion)}</p>
                  )}
                  {ultimo.fecha_creacion && (
                    <p className="text-caption text-fg-muted m-0">
                      Publicado {tiempoRelativo(ultimo.fecha_creacion).toLowerCase()}
                    </p>
                  )}
                </div>
                <Button href="/institucion/comunicados" variant="outline" size="sm" className="shrink-0">
                  Gestionar
                </Button>
              </div>
            </Card>
          )}

          {anteriores.length > 0 && (
            <div className="space-y-2.5">
              {anteriores.map((com) => (
                <Card key={com.id || com.id_comunicado} padding="sm" interactive>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" size="sm">
                          {com.categoriaNombre || com.categoria || "Comunicado oficial"}
                        </Badge>
                        {com.fecha_creacion && (
                          <span className="text-caption text-fg-muted">{tiempoRelativo(com.fecha_creacion)}</span>
                        )}
                      </div>
                      <p className="text-heading-sm text-fg m-0 truncate">{com.titulo}</p>
                    </div>
                    <Button href="/institucion/comunicados" variant="outline" size="sm" className="shrink-0">
                      Gestionar
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </PageSection>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card
          title="Tu identidad pública"
          description="Así ven los vecinos a tu institución en cada comunicado oficial."
          action={
            loading ? (
              <Skeleton variant="rounded" className="h-8 w-28 rounded-control" />
            ) : (
              <Button href="/institucion/profile" variant={faltantesPerfil.length > 0 ? "outline" : "ghost"} size="sm">
                {faltantesPerfil.length > 0 ? "Completar perfil" : "Ver perfil"}
              </Button>
            )
          }
        >
          {loading ? (
            <div className="flex items-start gap-3" aria-busy="true">
              <Skeleton variant="circular" className="w-10 h-10 shrink-0" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton variant="text" className="h-4 w-40 max-w-full" />
                  <Skeleton variant="rounded" className="h-5 w-24 rounded-full" />
                </div>
                <Skeleton variant="text" className="h-3.5 w-full" />
                <Skeleton variant="text" className="h-3.5 w-2/3" />
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <Avatar name={nombreInstitucion} src={perfilInstitucion?.foto} size="md" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-label text-fg m-0 truncate">{nombreInstitucion}</p>
                  <Badge variant={faltantesPerfil.length === 0 ? "success" : "warning"} size="sm">
                    {faltantesPerfil.length === 0 ? "Perfil completo" : "Datos sugeridos"}
                  </Badge>
                </div>
                <p className="text-caption text-fg-secondary m-0">
                  {faltantesPerfil.length > 0
                    ? `Podés sumar ${faltantesPerfil.join(", ")} desde tu perfil para reforzar la confianza de los vecinos.`
                    : [perfilInstitucion?.direccion, perfilInstitucion?.telefono].filter(Boolean).join(" · ") ||
                      `Institución oficial verificada en ${ciudadNombre}.`}
                </p>
              </div>
            </div>
          )}
        </Card>

        <Card
          title={`Cartelera oficial en ${ciudadNombre}`}
          description="Últimos comunicados públicos difundidos en tu localidad."
          action={
            loading ? (
              <Skeleton variant="rounded" className="h-8 w-20 rounded-control" />
            ) : (
              <Button href="/institucion/explorar" variant="ghost" size="sm" rightIcon={<ArrowRight size={14} />}>
                Explorar
              </Button>
            )
          }
        >
          {loading ? (
            <div className="space-y-2.5" aria-busy="true">
              {[0, 1].map((idx) => (
                <div key={idx} className="p-3 rounded-control bg-surface-sunken border border-border space-y-2">
                  <Skeleton variant="text" className="h-4 w-3/4" />
                  <Skeleton variant="text" className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : otrosComunicadosCiudad.length > 0 ? (
            <ul className="space-y-2.5 m-0 p-0 list-none">
              {otrosComunicadosCiudad.map((item) => (
                <li key={item.id} className="p-3 rounded-control bg-surface-sunken border border-border flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-label text-fg m-0 truncate">{item.titulo}</p>
                    <p className="text-caption text-fg-muted m-0 truncate">
                      {item.autorNombre || item.institucionNombre || "Institución local"}
                      {item.fecha_creacion ? ` · ${tiempoRelativo(item.fecha_creacion)}` : ""}
                    </p>
                  </div>
                  <Building2 size={15} className="text-fg-muted shrink-0 mt-0.5" aria-hidden="true" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-3.5 rounded-control bg-surface-sunken border border-border flex items-start gap-3">
              <Globe size={18} className="text-primary-fg shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-caption text-fg-secondary m-0">
                Todavía no hay otros comunicados publicados en {ciudadNombre}. Desde Explorar y Mapa podés seguir toda la actividad pública de los vecinos.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
