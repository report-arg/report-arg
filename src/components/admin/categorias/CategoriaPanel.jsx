"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Tag,
  Plus,
  Pencil,
  PowerOff,
  Power,
  Trash2,
  Eye,
  Loader2,
  MapPin,
  ArrowUpDown,
} from "lucide-react";
import apiClient from "@/services/apiClient";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import { TableSkeleton, FetchingContainer } from "@/components/ui";
import { getCategoryIcon } from "@/components/brand/icons";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/useDebounce";

import CategoriaStatsCards from "./CategoriaStatsCards";
import CategoriaFilterBar from "./CategoriaFilterBar";
import CategoriaModals from "./CategoriaModals";
import CategoriaOrdenModal from "./CategoriaOrdenModal";

const TIPO_CONFIG = {
  reclamo: {
    label: "Reclamo",
    badgeCls: "bg-warning-subtle text-warning border border-warning-border",
  },
  comunicado: {
    label: "Comunicado",
    badgeCls: "bg-info-subtle text-info border border-info-border",
  },
  ambos: {
    label: "Reclamo y Comunicado",
    badgeCls: "bg-success-subtle text-success border border-success-border",
  },
};

export default function CategoriaPanel() {
  const router = useRouter();
  const [categorias, setCategorias] = useState([]);
  const [resumenGlobal, setResumenGlobal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filtros
  const [busqueda, setBusqueda] = useState("");
  const debouncedBusqueda = useDebounce(busqueda, 350);
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  // Modales de acción
  const [modalBaja, setModalBaja] = useState(null);
  const [modalReactivar, setModalReactivar] = useState(null);
  const [modalEliminar, setModalEliminar] = useState(null);
  const [modalAsignacion, setModalAsignacion] = useState(null);
  const [ciudades, setCiudades] = useState([]);
  const [procesando, setProcesando] = useState(false);
  const [modalDetalle, setModalDetalle] = useState(null);
  const [modalOrden, setModalOrden] = useState(false);

  // Salvaguardas de ciclo de vida y condiciones de carrera
  const isMountedRef = useRef(true);
  const reqIdRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    apiClient.get("/admin/ciudades").then((res) => {
      if (isMountedRef.current && res.data?.ok && Array.isArray(res.data.data)) {
        setCiudades(res.data.data);
      }
    }).catch(() => { });
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchCategorias = useCallback(
    async (search = debouncedBusqueda, tipo = filtroTipo, estado = filtroEstado) => {
      const currentReqId = ++reqIdRef.current;
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (search && search.trim()) params.append("busqueda", search.trim());
        if (tipo) params.append("tipo", tipo);
        if (estado) params.append("estado", estado);

        const res = await apiClient.get(`/admin/categorias?${params.toString()}`);

        if (!isMountedRef.current || currentReqId !== reqIdRef.current) return;

        if (res.data?.ok) {
          const lista = res.data.data || [];
          setCategorias(lista);
          if (!search?.trim() && !tipo && !estado) {
            setResumenGlobal({
              total: lista.length,
              activas: lista.filter((c) => c.estado === "activo").length,
              inactivas: lista.filter((c) => c.estado === "inactivo").length,
            });
          }
        } else {
          setError(res.data?.mensaje || "Error al cargar categorías");
        }
      } catch (err) {
        if (!isMountedRef.current || currentReqId !== reqIdRef.current) return;
        setError(
          err.response?.data?.mensaje ||
          "No se pudo conectar con el servidor para consultar categorías."
        );
      } finally {
        if (isMountedRef.current && currentReqId === reqIdRef.current) {
          setLoading(false);
        }
      }
    },
    [debouncedBusqueda, filtroTipo, filtroEstado]
  );

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      fetchCategorias(debouncedBusqueda, filtroTipo, filtroEstado);
      return;
    }
    fetchCategorias(debouncedBusqueda, filtroTipo, filtroEstado);
  }, [debouncedBusqueda, filtroTipo, filtroEstado, fetchCategorias]);

  // Métricas globales (preservadas aunque haya filtros activos)
  const totalCategorias = resumenGlobal ? resumenGlobal.total : categorias.length;
  const activasCount = resumenGlobal
    ? resumenGlobal.activas
    : categorias.filter((c) => c.estado === "activo").length;
  const inactivasCount = resumenGlobal
    ? resumenGlobal.inactivas
    : categorias.filter((c) => c.estado === "inactivo").length;

  // Acciones
  async function handleConfirmBaja() {
    if (!modalBaja) return;
    setProcesando(true);
    try {
      const res = await apiClient.patch(`/admin/categorias/${modalBaja.id}/baja`);
      if (res.data?.ok) {
        toast.success(`Categoría "${modalBaja.nombre}" desactivada correctamente.`);
        if (isMountedRef.current) setModalBaja(null);
        await fetchCategorias();
      } else {
        toast.error(res.data?.mensaje || "Error al desactivar categoría.");
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al desactivar categoría.");
    } finally {
      if (isMountedRef.current) setProcesando(false);
    }
  }

  async function handleConfirmReactivar() {
    if (!modalReactivar) return;
    setProcesando(true);
    try {
      const res = await apiClient.patch(`/admin/categorias/${modalReactivar.id}/reactivar`);
      if (res.data?.ok) {
        toast.success(`Categoría "${modalReactivar.nombre}" activada correctamente.`);
        if (isMountedRef.current) setModalReactivar(null);
        await fetchCategorias();
      } else {
        toast.error(res.data?.mensaje || "Error al activar categoría.");
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al activar categoría.");
    } finally {
      if (isMountedRef.current) setProcesando(false);
    }
  }

  async function handleConfirmEliminar() {
    if (!modalEliminar) return;
    setProcesando(true);
    try {
      const res = await apiClient.delete(`/admin/categorias/${modalEliminar.id}`);
      if (res.data?.ok) {
        toast.success(`Categoría "${modalEliminar.nombre}" eliminada correctamente.`);
        if (isMountedRef.current) setModalEliminar(null);
        await fetchCategorias();
      } else {
        toast.error(res.data?.mensaje || "Error al eliminar categoría.");
      }
    } catch (err) {
      const msg = err.response?.data?.mensaje || "Error al eliminar categoría.";
      toast.error(msg, { duration: 5000 });
      if (isMountedRef.current) setModalEliminar(null);
    } finally {
      if (isMountedRef.current) setProcesando(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Tarjetas KPI */}
      <CategoriaStatsCards
        total={totalCategorias}
        activas={activasCount}
        inactivas={inactivasCount}
        loading={loading}
        filtroEstado={filtroEstado}
        onFiltroEstadoChange={setFiltroEstado}
      />

      {/* 2. Barra de Búsqueda y Filtros */}
      <CategoriaFilterBar
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        onLimpiarBusqueda={() => setBusqueda("")}
        filtroTipo={filtroTipo}
        onFiltroTipoChange={setFiltroTipo}
        filtroEstado={filtroEstado}
        onFiltroEstadoChange={setFiltroEstado}
        onRefresh={() => fetchCategorias()}
        loading={loading}
      />

      {/* 3. Tabla de Categorías */}
      <div className="bg-surface rounded-2xl border border-border shadow-xs overflow-hidden">
        {error && (
          <div className="p-6 text-center space-y-2">
            <p className="text-xs text-danger font-semibold m-0">{error}</p>
            <Button
              onClick={() => fetchCategorias()}
              variant="outline"
              size="sm"
            >
              Reintentar
            </Button>
          </div>
        )}

        {loading && !error && categorias.length === 0 && (
          <TableSkeleton columns={5} rows={5} hasMobileCards={false} />
        )}

        {!loading && !error && categorias.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-center px-4">
            <div className="w-12 h-12 rounded-2xl bg-surface-sunken border border-border flex items-center justify-center text-fg-muted mb-3">
              <Tag size={24} />
            </div>
            <h4 className="text-sm font-bold text-fg m-0">No se encontraron categorías</h4>
            <p className="text-xs text-fg-muted mt-1 max-w-sm m-0">
              {busqueda || filtroTipo || filtroEstado
                ? "No hay resultados para los criterios seleccionados."
                : "Aún no hay categorías creadas en el sistema."}
            </p>
            <Button
              onClick={() => router.push("/admin/categories/crear")}
              variant="primary"
              size="sm"
              leftIcon={<Plus size={14} />}
              className="mt-4"
            >
              Crear primera categoría
            </Button>
          </div>
        )}

        {!error && categorias.length > 0 && (
          <FetchingContainer isFetching={loading}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-surface-sunken border-b border-border text-fg-muted font-bold uppercase tracking-wider text-xs">
                    <th className="py-3 px-4">Categoría</th>
                    <th className="py-3 px-4">COD</th>
                    <th className="py-3 px-4">Ámbito</th>
                    <th className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-2">
                        Orden
                        <Button
                          onClick={() => setModalOrden(true)}
                          variant="outline"
                          size="sm"
                          leftIcon={<ArrowUpDown size={12} />}
                          aria-label="Ordenar categorías"
                          title="Ordenar categorías"
                        />
                      </div>
                    </th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {categorias.map((cat) => {
                    const CategoryIcon = getCategoryIcon(cat.codigo || cat.nombre, cat.nombre);
                    const esActiva = cat.estado === "activo";
                    const tipoInfo = TIPO_CONFIG[cat.tipo] || {
                      label: cat.tipo,
                      badgeCls: "bg-surface-sunken text-fg-secondary border-border",
                    };

                    return (
                      <tr key={cat.id} className="hover:bg-surface-sunken/50 transition-colors">
                        {/* Icono y Nombre */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary-fg flex items-center justify-center shrink-0">
                              <CategoryIcon size={18} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-fg m-0">
                                  {cat.nombre}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Codigo */}
                        <td className="py-3.5 px-4">
                          <span className="px-1.5 py-0.2 rounded text-xs font-mono font-semibold bg-surface-sunken text-fg-muted border border-border">
                            {cat.codigo || `CAT-${cat.id}`}
                          </span>
                        </td>

                        {/* Ámbito / Tipo */}
                        <td className="py-3.5 px-4">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${tipoInfo.badgeCls}`}>
                            {tipoInfo.label}
                          </span>
                        </td>

                        {/* Orden */}
                        <td className="py-3.5 px-4 text-center font-mono font-bold text-fg-secondary">
                          {cat.orden ?? 0}
                        </td>

                        {/* Estado */}
                        <td className="py-3.5 px-4">
                          <StatusBadge
                            status={esActiva ? "Activo" : "Inactivo"}
                            label={esActiva ? "Activa" : "Inactiva"}
                          />
                        </td>

                        {/* Acciones */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              onClick={() => setModalDetalle(cat)}
                              variant="outline"
                              size="sm"
                              leftIcon={<Eye size={12} />}
                            >
                              Detalle
                            </Button>

                            <Button
                              onClick={() => router.push(`/admin/categories/editar/${cat.id}`)}
                              variant="outline"
                              size="sm"
                              leftIcon={<Pencil size={13} />}
                              aria-label="Editar"
                              title="Editar categoría"
                            >
                            </Button>

                            {esActiva ? (
                              <Button
                                onClick={() => setModalBaja(cat)}
                                variant="danger-soft"
                                size="sm"
                                leftIcon={<PowerOff size={13} />}
                                aria-label="Desactivar"
                                title="Desactivar (Baja lógica)"
                              >
                              </Button>
                            ) : (
                              <Button
                                onClick={() => setModalReactivar(cat)}
                                variant="success"
                                size="sm"
                                leftIcon={<Power size={13} />}
                                aria-label="Activar"
                                title="Reactivar categoría"
                              >
                              </Button>
                            )}

                            <Button
                              onClick={() => setModalEliminar(cat)}
                              variant="outline"
                              size="sm"
                              leftIcon={<Trash2 size={13} className="text-danger" />}
                              aria-label="Eliminar"
                              title="Eliminar categoría física (si no tiene reclamos asociados)"
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </FetchingContainer>
        )}
      </div>

      <CategoriaOrdenModal
        isOpen={modalOrden}
        onClose={() => setModalOrden(false)}
        onSaved={() => fetchCategorias()}
      />

      {/* 4. Modales */}
      <CategoriaModals
        modalBaja={modalBaja}
        onCloseBaja={() => setModalBaja(null)}
        onConfirmBaja={handleConfirmBaja}
        modalReactivar={modalReactivar}
        onCloseReactivar={() => setModalReactivar(null)}
        onConfirmReactivar={handleConfirmReactivar}
        modalEliminar={modalEliminar}
        onCloseEliminar={() => setModalEliminar(null)}
        onConfirmEliminar={handleConfirmEliminar}
        modalAsignacion={modalAsignacion}
        onCloseAsignacion={() => setModalAsignacion(null)}
        modalDetalle={modalDetalle}
        onCloseDetalle={() => setModalDetalle(null)}
        ciudades={ciudades}
        procesando={procesando}
      />
    </div>
  );
}
