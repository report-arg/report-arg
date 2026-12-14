"use client";

import {
  MapPin,
  Building2,
  User,
  Eye,
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  Inbox,
  AlertTriangle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { TableSkeleton, FetchingContainer } from "@/components/ui";
import ReclamoStatusBadge from "@/components/reclamos/ReclamoStatusBadge";
import { getCategoryIcon } from "@/components/brand/icons";
import { tiempoRelativo } from "@/utils/dateFormatters";

export default function ReclamoTable({
  reclamos = [],
  loading = false,
  pagina = 1,
  totalPaginas = 1,
  onCambiarPagina,
  onVerDetalle,
  onReasignar,
}) {
  if (loading && reclamos.length === 0) {
    return <TableSkeleton columns={7} rows={6} />;
  }

  if (!loading && reclamos.length === 0) {
    return (
      <div className="bg-surface rounded-2xl border border-border shadow-xs py-16 px-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-surface-sunken border border-border flex items-center justify-center mx-auto mb-3 text-fg-muted">
          <Inbox size={24} />
        </div>
        <h4 className="text-base font-bold text-fg m-0">No se encontraron reclamos</h4>
        <p className="text-xs text-fg-secondary mt-1 max-w-sm mx-auto">
          No hay reportes que coincidan con los criterios de búsqueda o filtros seleccionados.
        </p>
      </div>
    );
  }

  return (
    <FetchingContainer isFetching={loading}>
      <div className="bg-surface rounded-2xl border border-border shadow-xs overflow-hidden">
      {/* Tabla Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-surface-sunken border-b border-border text-fg-secondary font-semibold uppercase tracking-wider text-xs">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Reclamo / Ubicación</th>
              <th className="py-3 px-4">Categoría</th>
              <th className="py-3 px-4">Institución Responsable</th>
              <th className="py-3 px-4">Autor / Fecha</th>
              <th className="py-3 px-4">Estado</th>
              <th className="py-3 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {reclamos.map((r) => {
              const CatIcon = getCategoryIcon(r.categoriaCodigo || r.categoriaNombre, r.categoriaNombre);
              return (
                <tr key={r.id} className="hover:bg-surface-sunken/50 transition-colors">
                  {/* ID */}
                  <td className="py-3.5 px-4 font-mono font-bold text-fg-muted whitespace-nowrap">
                    #{String(r.id).padStart(4, "0")}
                  </td>

                  {/* Título y Dirección */}
                  <td className="py-3.5 px-4 max-w-xs">
                    <p className="font-semibold text-fg line-clamp-1 m-0">
                      {r.titulo}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-fg-secondary mt-1">
                      <MapPin size={12} className="shrink-0 text-fg-muted" />
                      <span className="truncate">
                        {r.ciudadNombre ? `${r.ciudadNombre} · ` : ""}
                        {r.direccion || "Sin dirección especificada"}
                      </span>
                    </div>
                  </td>

                  {/* Categoría */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-sunken border border-border text-fg text-xs font-medium">
                      <CatIcon size={14} className="text-primary-fg shrink-0" />
                      <span>{r.categoriaNombre || "General"}</span>
                    </div>
                  </td>

                  {/* Institución */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {r.institucionNombre ? (
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-xs text-fg">
                          <Building2 size={13} className="text-fg-muted shrink-0" />
                          <span className="font-medium truncate max-w-[180px]">
                            {r.institucionNombre}
                          </span>
                        </div>
                        {r.tieneAnomalia && (
                          <span className="inline-flex items-center gap-1 text-xs text-danger bg-danger-subtle px-1.5 py-0.5 rounded border border-danger-border w-fit">
                            <AlertTriangle size={10} /> Institución inactiva
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-warning bg-warning-subtle px-2 py-0.5 rounded-md border border-warning-border">
                        <AlertTriangle size={11} /> Sin asignar
                      </span>
                    )}
                  </td>

                  {/* Autor y Fecha */}
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs text-fg-secondary">
                    <p className="m-0 text-fg font-medium truncate max-w-[150px]">
                      {r.autorNombre || "Ciudadano"}
                    </p>
                    <p className="m-0 text-xs text-fg-muted mt-0.5">
                      {tiempoRelativo(r.fecha_creacion)}
                    </p>
                  </td>

                  {/* Estado */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <ReclamoStatusBadge estado={r.estado} />
                  </td>

                  {/* Acciones */}
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onVerDetalle?.(r.id)}
                        leftIcon={<Eye size={14} />}
                        title="Ver detalle e historial"
                      >
                        Detalle
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onReasignar?.(r)}
                        leftIcon={<ArrowRightLeft size={14} />}
                        className="text-primary-fg hover:bg-primary-subtle"
                        title="Reasignar a otra institución"
                      >
                        Reasignar
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Tarjetas Mobile */}
      <div className="md:hidden divide-y divide-border">
        {reclamos.map((r) => {
          const CatIcon = getCategoryIcon(r.categoriaCodigo || r.categoriaNombre, r.categoriaNombre);
          return (
            <div key={r.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-fg-muted">
                  #{String(r.id).padStart(4, "0")}
                </span>
                <ReclamoStatusBadge estado={r.estado} />
              </div>

              <h4 className="font-semibold text-fg text-sm m-0">
                {r.titulo}
              </h4>

              <div className="space-y-1.5 text-xs text-fg-secondary">
                <div className="flex items-center gap-1.5">
                  <CatIcon size={13} className="text-primary-fg shrink-0" />
                  <span>{r.categoriaNombre || "General"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin size={13} className="text-fg-muted shrink-0" />
                  <span className="truncate">{r.direccion || "Sin dirección"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 size={13} className="text-fg-muted shrink-0" />
                  <span>{r.institucionNombre || "Sin asignar"}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <User size={12} className="shrink-0" />
                  <span>{r.autorNombre || "Ciudadano"} · {tiempoRelativo(r.fecha_creacion)}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onVerDetalle?.(r.id)}
                  leftIcon={<Eye size={14} />}
                >
                  Ver Detalle
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onReasignar?.(r)}
                  leftIcon={<ArrowRightLeft size={14} />}
                  className="text-primary-fg"
                >
                  Reasignar
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div className="p-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span className="text-fg-muted">
            Página <strong>{pagina}</strong> de <strong>{totalPaginas}</strong>
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={pagina <= 1}
              onClick={() => onCambiarPagina?.(pagina - 1)}
              leftIcon={<ChevronLeft size={14} />}
            >
              Anterior
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={pagina >= totalPaginas}
              onClick={() => onCambiarPagina?.(pagina + 1)}
              rightIcon={<ChevronRight size={14} />}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}
      </div>
    </FetchingContainer>
  );
}
