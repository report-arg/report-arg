"use client";

import { useState, useEffect } from "react";
import {
    Tag,
    Layers,
    ArrowUpDown,
    Building2,
    MapPin,
    ChevronDown,
    CheckCircle2,
    Info,
    AlertTriangle,
    FileText,
} from "lucide-react";

import Modal from "@/components/ui/Modal";
import Badge from "@/components/ui/Badge";
import Select from "@/components/ui/Select";
import apiClient from "@/services/apiClient";

export default function CategoriaDetailModal({
    isOpen,
    onClose,
    categoria,
    ciudades = [],
}) {
    const [asignacionesAbiertas, setAsignacionesAbiertas] = useState(false);
    const [ciudadSeleccionada, setCiudadSeleccionada] = useState("");
    const [asignacion, setAsignacion] = useState(null);
    const [loadingAsignacion, setLoadingAsignacion] = useState(false);
    const [errorAsignacion, setErrorAsignacion] = useState(false);

    const tipos = {
        reclamo: "Reclamo",
        comunicado: "Comunicado",
        ambos: "Reclamos y comunicados",
    };

    const activa = categoria?.estado === "activo";

    const opcionesCiudades = ciudades.map((ciudad) => ({
        value: String(ciudad.id_ciudad ?? ciudad.id),
        label: `${ciudad.nombre}${ciudad.provincia ? ` (${ciudad.provincia})` : ""}`,
    }));

    // Seleccionar la primera ciudad disponible.
    useEffect(() => {
        if (!isOpen) {
            setAsignacionesAbiertas(false);
            return;
        }

        if (ciudades.length > 0 && !ciudadSeleccionada) {
            setCiudadSeleccionada(
                String(ciudades[0].id_ciudad ?? ciudades[0].id)
            );
        }
    }, [isOpen, ciudades, ciudadSeleccionada]);

    // Consultar la asignación solamente cuando se despliega la sección.
    useEffect(() => {
        if (
            !isOpen ||
            !asignacionesAbiertas ||
            !categoria?.id ||
            !ciudadSeleccionada
        ) {
            setAsignacion(null);
            return;
        }

        let isMounted = true;

        setLoadingAsignacion(true);
        setAsignacion(null);
        setErrorAsignacion(false);

        apiClient
            .get(
                `/admin/categorias/${categoria.id}/asignacion?id_ciudad=${ciudadSeleccionada}`
            )
            .then((res) => {
                if (isMounted && res.data?.ok) {
                    setAsignacion(res.data.data);
                } else if (isMounted) {
                    setErrorAsignacion(true);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setErrorAsignacion(true);
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoadingAsignacion(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [
        isOpen,
        asignacionesAbiertas,
        categoria?.id,
        ciudadSeleccionada,
    ]);

    if (!categoria) return null;

    const tipoCobertura = {
        especializada: {
            label: "Especializada",
            variant: "primary",
            icon: <CheckCircle2 size={13} />,
        },
        principal: {
            label: "Institución principal (respaldo)",
            variant: "warning",
            icon: <Info size={13} />,
        },
        ninguna: {
            label: "Sin cobertura",
            variant: "danger",
            icon: <AlertTriangle size={13} />,
        },
    };

    const cobertura = asignacion
        ? tipoCobertura[asignacion.tipo] || tipoCobertura.ninguna
        : null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Detalle de categoría"
            description="Información general y asignaciones territoriales"
            icon={<Tag size={20} />}
            maxWidth="xl"
        >
            <div className="space-y-5">

                {/* Identificación */}
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                            {categoria.nombre}
                        </h3>

                        <div className="flex items-center gap-2">
                            <span className="rounded-md bg-gray-100 px-2.5 py-1 font-mono text-xs font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                                {categoria.codigo}
                            </span>

                            <Badge variant={activa ? "success" : "danger"}>
                                {activa ? "Activa" : "Inactiva"}
                            </Badge>
                        </div>
                    </div>

                    <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                        {categoria.descripcion || "Sin descripción"}
                    </p>
                </div>

                {/* Información general */}
                <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
                    <h4 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
                        Información general
                    </h4>

                    <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">

                        <div className="flex items-start gap-3">
                            <Layers
                                size={18}
                                className="mt-0.5 shrink-0 text-gray-400"
                            />
                            <div className="min-w-0">
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Ámbito
                                </p>
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                    {tipos[categoria.tipo] || categoria.tipo}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <ArrowUpDown
                                size={18}
                                className="mt-0.5 shrink-0 text-gray-400"
                            />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Orden de visualización
                                </p>
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                    {categoria.orden}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Building2
                                size={18}
                                className="mt-0.5 shrink-0 text-gray-400"
                            />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Instituciones especializadas
                                </p>
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                    {categoria.instituciones_especializadas_count ?? 0}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <MapPin
                                size={18}
                                className="mt-0.5 shrink-0 text-gray-400"
                            />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Ciudades especializadas
                                </p>
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                    {categoria.ciudades_especializadas_count ?? 0}
                                </p>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Asignaciones territoriales desplegables */}
                <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
                    <button
                        type="button"
                        onClick={() =>
                            setAsignacionesAbiertas((prev) => !prev)
                        }
                        aria-expanded={asignacionesAbiertas}
                        className="flex w-full items-center justify-between gap-3 rounded-lg p-2 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                                <Building2 size={18} />
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                    Asignaciones territoriales
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Consultar instituciones responsables por localidad
                                </p>
                            </div>
                        </div>

                        <ChevronDown
                            size={20}
                            className={`shrink-0 text-gray-400 transition-transform duration-200 ${asignacionesAbiertas ? "rotate-180" : ""
                                }`}
                        />
                    </button>

                    {asignacionesAbiertas && (
                        <div className="mt-3 space-y-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4 dark:border-gray-700 dark:bg-gray-800/40">

                            {/* Selector de ciudad */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300">
                                    <MapPin size={14} />
                                    Localidad
                                </label>

                                {opcionesCiudades.length > 0 ? (
                                    <Select
                                        value={ciudadSeleccionada}
                                        onChange={setCiudadSeleccionada}
                                        options={opcionesCiudades}
                                        placeholder="Seleccionar localidad..."
                                        className="w-full text-xs"
                                    />
                                ) : (
                                    <p className="text-xs text-gray-500">
                                        No hay localidades disponibles.
                                    </p>
                                )}
                            </div>

                            {/* Resultado de la asignación */}
                            <div className="rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800">
                                {loadingAsignacion ? (
                                    <p className="py-3 text-center text-xs text-gray-500">
                                        Consultando asignación institucional...
                                    </p>
                                ) : errorAsignacion ? (
                                    <p className="py-3 text-center text-xs text-red-500">
                                        No se pudo consultar la asignación. Intentá nuevamente.
                                    </p>
                                ) : !asignacion ? (
                                    <p className="py-3 text-center text-xs text-gray-500">
                                        Seleccioná una localidad para consultar su asignación.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                                Tipo de cobertura
                                            </span>

                                            <Badge
                                                variant={cobertura.variant}
                                                size="sm"
                                                icon={cobertura.icon}
                                            >
                                                {cobertura.label}
                                            </Badge>
                                        </div>

                                        <div className="flex items-start gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                                            <Building2
                                                size={18}
                                                className="mt-0.5 shrink-0 text-gray-400"
                                            />

                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                                                    {asignacion.institucion?.nombre ||
                                                        "Sin institución asignada"}
                                                </p>

                                                {asignacion.detalle && (
                                                    <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                                                        {asignacion.detalle}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </Modal>
    );
}