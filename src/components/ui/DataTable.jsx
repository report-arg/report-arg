"use client";

import { cn } from "@/utils/cn";
import EmptyState from "./EmptyState";
import { FetchingContainer } from "./Skeleton";
import { ErrorStateBanner, TableSkeleton } from "./SkeletonPresets";

const ALIGN = { left: "text-left", right: "text-right", center: "text-center" };

/**
 * Tabla de datos con los cuatro estados resueltos: carga inicial, error,
 * vacío y recarga (conserva las filas). En mobile usa `renderMobileCard` si se pasa.
 *
 * @param {Object} props
 * @param {{ key: string, header: React.ReactNode, render?: Function, align?: 'left'|'right'|'center', className?: string }[]} props.columns
 * @param {Array} [props.rows=[]]
 * @param {Function} [props.getRowKey] - Por defecto usa row.id
 * @param {string} props.caption - Descripción accesible de la tabla
 * @param {boolean} [props.loading=false]
 * @param {string} [props.error] - Mensaje de error; muestra ErrorStateBanner
 * @param {Function} [props.onRetry]
 * @param {string} [props.emptyTitle]
 * @param {string} [props.emptyDescription]
 * @param {Function} [props.renderMobileCard] - (row) => ReactNode para pantallas chicas
 * @param {Function} [props.onRowClick]
 */
export default function DataTable({
  columns,
  rows = [],
  getRowKey = (row) => row.id,
  caption,
  loading = false,
  error,
  onRetry,
  emptyTitle = "No hay resultados",
  emptyDescription = "Probá cambiar los filtros o la búsqueda.",
  renderMobileCard,
  onRowClick,
  className = "",
}) {
  if (loading && rows.length === 0) {
    return <TableSkeleton columns={columns.length} rows={6} hasMobileCards={Boolean(renderMobileCard)} />;
  }
  if (error) return <ErrorStateBanner message={error} onRetry={onRetry} />;
  if (rows.length === 0) return <EmptyState title={emptyTitle} description={emptyDescription} />;

  return (
    <FetchingContainer isFetching={loading}>
      <div className={cn("rounded-card bg-surface border border-border shadow-card overflow-hidden", className)}>
        <div className={cn("overflow-x-auto", renderMobileCard && "hidden md:block")}>
          <table className="w-full text-body-sm border-collapse">
            <caption className="sr-only">{caption}</caption>
            <thead className="bg-surface-sunken">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn("px-4 py-3 text-micro uppercase text-fg-muted border-b border-border whitespace-nowrap", ALIGN[col.align || "left"], col.className)}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-divider">
              {rows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn("text-fg-secondary", onRowClick && "cursor-pointer hover:bg-surface-hover")}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={cn("px-4 py-3 align-middle", ALIGN[col.align || "left"], col.className)}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {renderMobileCard && (
          <ul className="md:hidden divide-y divide-divider m-0 p-0 list-none" aria-label={caption}>
            {rows.map((row) => (
              <li key={getRowKey(row)} className="p-4">{renderMobileCard(row)}</li>
            ))}
          </ul>
        )}
      </div>
    </FetchingContainer>
  );
}
