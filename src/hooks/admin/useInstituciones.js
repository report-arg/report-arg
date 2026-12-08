"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import apiClient from "@/services/apiClient";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/useDebounce";

/**
 * Hook centralizado para la gestión de instituciones y solicitudes.
 * Comparte lógica de consulta, filtros, estadísticas, verificación, rechazo,
 * suspensión/rehabilitación, asignación de categorías e institución principal
 * entre el padrón general (/admin/institutions) y la bandeja de solicitudes (/admin/solicitudes).
 *
 * @param {Object} options
 * @param {string} [options.filtroInicialEstado="todos"] - Estado inicial ('todos', 'verificada', 'pendiente', 'rechazada', 'suspendida')
 * @param {boolean} [options.fetchStats=true] - Si debe consultar las estadísticas globales
 * @param {boolean} [options.fetchCatalogos=true] - Si debe consultar ciudades y categorías globales
 * @param {number} [options.limite=15] - Cantidad de registros por página
 */
export function useInstituciones({
  filtroInicialEstado = "todos",
  fetchStats = true,
  fetchCatalogos = true,
  limite = 15,
} = {}) {
  const [instituciones, setInstituciones] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    verificadas: 0,
    pendientes: 0,
    rechazadas: 0,
    suspendidas: 0,
  });
  const [ciudades, setCiudades] = useState([]);
  const [categoriasGlobales, setCategoriasGlobales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingStats, setLoadingStats] = useState(false);
  const [error, setError] = useState("");

  // Paginación y filtros
  const [busqueda, setBusqueda] = useState("");
  const debouncedBusqueda = useDebounce(busqueda, 350);
  const [filtroEstado, setFiltroEstado] = useState(filtroInicialEstado);
  const [filtroCiudad, setFiltroCiudad] = useState("");
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalRegistros, setTotalRegistros] = useState(0);

  // Estados de modales compartidos
  const [modalDetalle, setModalDetalle] = useState(null);
  const [modalAprobar, setModalAprobar] = useState(null);
  const [modalRechazar, setModalRechazar] = useState(null);
  const [modalCambiarEstado, setModalCambiarEstado] = useState(null);
  const [modalPrincipal, setModalPrincipal] = useState(null);
  const [procesandoAccion, setProcesandoAccion] = useState(false);

  // Salvaguardas de ciclo de vida y condiciones de carrera
  const isMountedRef = useRef(true);
  const reqIdRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Cargar catálogos auxiliares (ciudades y categorías activas)
  const cargarCatalogos = useCallback(async () => {
    if (!fetchCatalogos) return;
    try {
      const [resCiudades, resCategorias] = await Promise.allSettled([
        apiClient.get("/ciudades"),
        apiClient.get("/admin/categorias"),
      ]);

      if (!isMountedRef.current) return;

      if (resCiudades.status === "fulfilled" && resCiudades.value.data?.ok) {
        const listaCiudades = resCiudades.value.data.data || [];
        setCiudades(Array.isArray(listaCiudades) ? listaCiudades : []);
      }

      if (resCategorias.status === "fulfilled") {
        const payload = resCategorias.value.data;
        const listaCat = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
          ? payload.data
          : [];
        setCategoriasGlobales(listaCat.filter((c) => Number(c.activa ?? 1) === 1));
      }
    } catch {
      // Catálogos auxiliares opcionales
    }
  }, [fetchCatalogos]);

  // Cargar estadísticas globales
  const cargarStats = useCallback(async () => {
    if (!fetchStats) return;
    try {
      setLoadingStats(true);
      const res = await apiClient.get("/admin/instituciones/stats");
      if (isMountedRef.current && res.data?.ok && res.data?.data) {
        setStats(res.data.data);
      }
    } catch {
      // Error silencioso en estadísticas secundarias
    } finally {
      if (isMountedRef.current) {
        setLoadingStats(false);
      }
    }
  }, [fetchStats]);

  // Cargar listado de instituciones con control estricto de concurrencia
  const cargarInstituciones = useCallback(
    async (
      p = 1,
      search = debouncedBusqueda,
      estado = filtroEstado,
      idCiudad = filtroCiudad
    ) => {
      const currentReqId = ++reqIdRef.current;
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (estado && estado !== "todos") params.append("estado", estado);
        if (idCiudad) params.append("id_ciudad", String(idCiudad));
        if (search && search.trim()) params.append("busqueda", search.trim());
        params.append("pagina", String(p));
        params.append("limite", String(limite));

        const res = await apiClient.get(`/admin/instituciones?${params.toString()}`);

        if (!isMountedRef.current || currentReqId !== reqIdRef.current) return;

        if (res.data?.ok) {
          const lista = res.data.data || [];
          setInstituciones(lista);
          setTotalPaginas(res.data.totalPaginas || 1);
          setTotalRegistros(res.data.total || 0);
          setPagina(res.data.pagina || p);

          // Sincronizar modalDetalle si está abierto
          setModalDetalle((prev) => {
            if (!prev) return null;
            const actualizada = lista.find((item) => item.id === prev.id);
            return actualizada || prev;
          });
        } else {
          setError(res.data?.mensaje || "Error al cargar las instituciones.");
        }
      } catch (err) {
        if (!isMountedRef.current || currentReqId !== reqIdRef.current) return;
        setError(
          err.response?.data?.mensaje ||
            "No se pudo conectar con el servidor para consultar las instituciones."
        );
      } finally {
        if (isMountedRef.current && currentReqId === reqIdRef.current) {
          setLoading(false);
        }
      }
    },
    [limite, debouncedBusqueda, filtroEstado, filtroCiudad]
  );

  // Efecto inicial y cuando cambian filtros: reinicia a página 1
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      cargarCatalogos();
      cargarStats();
      cargarInstituciones(1, debouncedBusqueda, filtroEstado, filtroCiudad);
      return;
    }
    setPagina(1);
    cargarInstituciones(1, debouncedBusqueda, filtroEstado, filtroCiudad);
  }, [
    debouncedBusqueda,
    filtroEstado,
    filtroCiudad,
    cargarCatalogos,
    cargarStats,
    cargarInstituciones,
  ]);

  // Manejar cambio de página
  const cambiarPagina = (nuevaPagina) => {
    if (nuevaPagina < 1 || nuevaPagina > totalPaginas || nuevaPagina === pagina) return;
    setPagina(nuevaPagina);
    cargarInstituciones(nuevaPagina, debouncedBusqueda, filtroEstado, filtroCiudad);
  };

  // Limpiar búsqueda
  const limpiarBusqueda = () => {
    setBusqueda("");
  };

  // Acción: Verificar / Aprobar institución
  const verificarInstitucion = async (institucion, opciones = {}) => {
    if (!institucion?.id) return false;
    setProcesandoAccion(true);
    try {
      const payload = {};
      if (Array.isArray(opciones.categorias)) {
        payload.categorias = opciones.categorias;
      }
      if (opciones.es_principal !== undefined) {
        payload.es_principal = Boolean(opciones.es_principal);
      }
      if (opciones.activar_ciudad === true) {
        payload.activar_ciudad = true;
      }
      if (
        opciones.puede_gestionar_reclamos === false ||
        opciones.puede_publicar_comunicados === false
      ) {
        payload.puede_gestionar_reclamos = Boolean(opciones.puede_gestionar_reclamos ?? true);
        payload.puede_publicar_comunicados = Boolean(opciones.puede_publicar_comunicados ?? true);
      }

      const hasPayload = Object.keys(payload).length > 0;
      const res = hasPayload
        ? await apiClient.put(`/admin/instituciones/${institucion.id}/verificar`, payload)
        : await apiClient.put(`/admin/instituciones/${institucion.id}/verificar`);
      if (res.data?.ok) {
        toast.success(
          res.data.ciudad_activada
            ? `Institución "${institucion.nombre}" verificada y ciudad activada correctamente.`
            : `Institución "${institucion.nombre}" verificada correctamente.`
        );
        if (isMountedRef.current) {
          setModalAprobar(null);
          if (modalDetalle?.id === institucion.id && res.data.data) {
            setModalDetalle(res.data.data);
          }
        }
        await cargarInstituciones(pagina, debouncedBusqueda, filtroEstado, filtroCiudad);
        await cargarStats();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("admin:solicitudes-updated"));
        }
        return true;
      } else {
        toast.error(res.data?.mensaje || "Error al verificar la institución.");
        return false;
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al procesar la verificación.");
      return false;
    } finally {
      if (isMountedRef.current) {
        setProcesandoAccion(false);
      }
    }
  };

  // Acción: Rechazar institución con motivo
  const rechazarInstitucion = async (institucion, motivo) => {
    if (!institucion?.id) return { ok: false, error: "ID de institución inválido" };
    if (!motivo || !motivo.trim()) {
      return {
        ok: false,
        error: "El motivo de rechazo es obligatorio para notificar a la entidad.",
      };
    }

    setProcesandoAccion(true);
    try {
      const res = await apiClient.put(`/admin/instituciones/${institucion.id}/rechazar`, {
        motivo: motivo.trim(),
      });
      if (res.data?.ok) {
        toast.success(`Solicitud de "${institucion.nombre}" rechazada correctamente.`);
        if (isMountedRef.current) {
          setModalRechazar(null);
          if (modalDetalle?.id === institucion.id && res.data.data) {
            setModalDetalle(res.data.data);
          }
        }
        await cargarInstituciones(pagina, debouncedBusqueda, filtroEstado, filtroCiudad);
        await cargarStats();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("admin:solicitudes-updated"));
        }
        return { ok: true };
      } else {
        const msg = res.data?.mensaje || "Error al rechazar la institución.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    } catch (err) {
      const msg = err.response?.data?.mensaje || "Error al rechazar la institución.";
      toast.error(msg);
      return { ok: false, error: msg };
    } finally {
      if (isMountedRef.current) {
        setProcesandoAccion(false);
      }
    }
  };

  // Acción: Suspender o rehabilitar una institución verificada
  const cambiarEstadoInstitucion = async (institucion, { activo, motivo }) => {
    if (!institucion?.id) return { ok: false, error: "ID de institución inválido" };
    if (!activo && (!motivo || !motivo.trim())) {
      return {
        ok: false,
        error: "El motivo de suspensión es obligatorio para registrar en auditoría.",
      };
    }

    setProcesandoAccion(true);
    try {
      const res = await apiClient.patch(`/admin/instituciones/${institucion.id}/estado`, {
        activo: Boolean(activo),
        motivo: motivo ? motivo.trim() : undefined,
      });

      if (res.data?.ok) {
        toast.success(
          res.data.mensaje ||
            (activo
              ? `Institución "${institucion.nombre}" rehabilitada.`
              : `Institución "${institucion.nombre}" suspendida.`)
        );
        if (isMountedRef.current) {
          setModalCambiarEstado(null);
          if (modalDetalle?.id === institucion.id && res.data.data) {
            setModalDetalle(res.data.data);
          }
        }
        await cargarInstituciones(pagina, debouncedBusqueda, filtroEstado, filtroCiudad);
        await cargarStats();
        return { ok: true, data: res.data.data };
      } else {
        const msg = res.data?.mensaje || "No se pudo cambiar el estado operativo.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    } catch (err) {
      const msg =
        err.response?.data?.mensaje || "Error al cambiar el estado operativo de la institución.";
      toast.error(msg);
      return { ok: false, error: msg };
    } finally {
      if (isMountedRef.current) {
        setProcesandoAccion(false);
      }
    }
  };

  // Acción: Actualizar categorías autorizadas de la institución
  const actualizarCategoriasInstitucion = async (institucion, categoriasIds) => {
    if (!institucion?.id) return { ok: false, error: "ID de institución inválido" };
    setProcesandoAccion(true);
    try {
      const res = await apiClient.put(`/admin/instituciones/${institucion.id}/categorias`, {
        categorias: categoriasIds,
      });
      if (res.data?.ok) {
        toast.success("Categorías operativas actualizadas correctamente.");
        if (isMountedRef.current && modalDetalle?.id === institucion.id) {
          setModalDetalle((prev) =>
            prev ? { ...prev, categorias: res.data.data || [] } : null
          );
        }
        await cargarInstituciones(pagina, debouncedBusqueda, filtroEstado, filtroCiudad);
        return { ok: true, data: res.data.data };
      } else {
        const msg = res.data?.mensaje || "Error al actualizar las categorías.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    } catch (err) {
      const msg =
        err.response?.data?.mensaje ||
        "Conflicto o error al actualizar las categorías de la institución.";
      toast.error(msg);
      return { ok: false, error: msg };
    } finally {
      if (isMountedRef.current) {
        setProcesandoAccion(false);
      }
    }
  };

  // Acción: Actualizar operaciones habilitadas (reclamos / comunicados)
  const actualizarOperacionesInstitucion = async (institucion, operaciones) => {
    if (!institucion?.id) return { ok: false, error: "ID de institución inválido" };
    setProcesandoAccion(true);
    try {
      const res = await apiClient.put(`/admin/instituciones/${institucion.id}/operaciones`, {
        puede_gestionar_reclamos: Boolean(operaciones?.puede_gestionar_reclamos),
        puede_publicar_comunicados: Boolean(operaciones?.puede_publicar_comunicados),
      });
      if (res.data?.ok) {
        toast.success(res.data.mensaje || "Operaciones institucionales actualizadas correctamente.");
        if (isMountedRef.current && modalDetalle?.id === institucion.id && res.data.data) {
          setModalDetalle(res.data.data);
        }
        await cargarInstituciones(pagina, debouncedBusqueda, filtroEstado, filtroCiudad);
        return { ok: true, data: res.data.data };
      } else {
        const msg = res.data?.mensaje || "No se pudieron actualizar las operaciones.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    } catch (err) {
      const msg =
        err.response?.data?.mensaje || "Error al actualizar las operaciones institucionales.";
      toast.error(msg);
      return { ok: false, error: msg };
    } finally {
      if (isMountedRef.current) {
        setProcesandoAccion(false);
      }
    }
  };

  // Acción: Designar institución como principal de su ciudad
  const designarPrincipalInstitucion = async (institucion) => {
    if (!institucion?.id) return false;
    setProcesandoAccion(true);
    try {
      const res = await apiClient.put(`/admin/instituciones/${institucion.id}/principal`);
      if (res.data?.ok) {
        toast.success(
          res.data.mensaje ||
            `"${institucion.nombre}" fue designada como institución principal de su ciudad.`
        );
        if (isMountedRef.current) {
          setModalPrincipal(null);
          if (modalDetalle?.id === institucion.id && res.data.data) {
            setModalDetalle(res.data.data);
          }
        }
        await cargarInstituciones(pagina, debouncedBusqueda, filtroEstado, filtroCiudad);
        return true;
      } else {
        toast.error(res.data?.mensaje || "No se pudo designar como institución principal.");
        return false;
      }
    } catch (err) {
      toast.error(
        err.response?.data?.mensaje || "Error al designar como institución principal."
      );
      return false;
    } finally {
      if (isMountedRef.current) {
        setProcesandoAccion(false);
      }
    }
  };

  return {
    instituciones,
    stats,
    ciudades,
    categoriasGlobales,
    loading,
    loadingStats,
    error,
    pagina,
    totalPaginas,
    totalRegistros,
    cambiarPagina,
    busqueda,
    setBusqueda,
    limpiarBusqueda,
    filtroEstado,
    setFiltroEstado,
    filtroCiudad,
    setFiltroCiudad,
    cargarInstituciones,
    cargarStats,
    // Modales y acciones
    modalDetalle,
    setModalDetalle,
    modalAprobar,
    setModalAprobar,
    modalRechazar,
    setModalRechazar,
    modalCambiarEstado,
    setModalCambiarEstado,
    modalPrincipal,
    setModalPrincipal,
    procesandoAccion,
    verificarInstitucion,
    rechazarInstitucion,
    cambiarEstadoInstitucion,
    actualizarCategoriasInstitucion,
    actualizarOperacionesInstitucion,
    designarPrincipalInstitucion,
  };
}

export default useInstituciones;
