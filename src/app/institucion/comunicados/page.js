"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  PlusCircle, CheckCircle, Clock, Eye, EyeOff,
  Pencil, Trash2, X, ImageIcon, Megaphone
} from "lucide-react";
import apiClient from "@/services/apiClient";
import { uploadImage } from "@/services/uploadService";
import useCategorias from "@/hooks/useCategorias";
import { toast } from "sonner";
import { tiempoRelativo } from "@/utils/dateFormatters";
import PageHeader from "@/components/layout/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import { Button, CategoriaDropdown, ComunicadoGridSkeleton, ConfirmModal, ErrorStateBanner, Input, Modal } from "@/components/ui";
import RichTextEditor from "@/components/ui/RichTextEditor";
import RichTextContent from "@/components/ui/RichTextContent";
import { isRichTextEmpty, sanitizeRichText } from "@/utils/richText";

const ESTADO_CONFIG = {
  recibido: { label: "Publicado", cls: "inst-com-badge-publicado", icon: Eye },
  en_proceso: { label: "Publicado", cls: "inst-com-badge-publicado", icon: Eye },
  resuelto: { label: "Publicado", cls: "inst-com-badge-publicado", icon: Eye },
  rechazado: { label: "Borrador", cls: "inst-com-badge-borrador", icon: EyeOff },
  publicado: { label: "Publicado", cls: "inst-com-badge-publicado", icon: Eye },
  Publicado: { label: "Publicado", cls: "inst-com-badge-publicado", icon: Eye },
};

export default function ComunicadosInstitucionPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [comunicados, setComunicados] = useState([]);
  const { categorias } = useCategorias("comunicado");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");

  // Estado para Edición de Comunicado
  const [comunicadoEditando, setComunicadoEditando] = useState(null);
  const [editTitulo, setEditTitulo] = useState("");
  const [editDescripcion, setEditDescripcion] = useState("");
  const [editCategoriaId, setEditCategoriaId] = useState("");
  const [editImagenPreview, setEditImagenPreview] = useState(null);
  const [editImagenFile, setEditImagenFile] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // Estado para Eliminación de Comunicado
  const [comunicadoAEliminar, setComunicadoAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user?.id) return;

    setLoading(true);
    setError("");
    apiClient.get(`/comunicados/mis-comunicados?usuario=${session.user.id}`)
      .then(r => r.data)
      .then(comData => {
        if (comData.ok) setComunicados(comData.data || []);
        else setError("No se pudieron cargar los comunicados.");
      })
      .catch(() => setError("No se pudieron cargar los comunicados. Intentá nuevamente."))
      .finally(() => setLoading(false));
  }, [session?.user?.id, status]);

  function abrirModalEdicion(com) {
    setComunicadoEditando(com);
    setEditTitulo(com.titulo || "");
    setEditDescripcion(com.descripcion || "");
    setEditCategoriaId(com.categoriaId ? Number(com.categoriaId) : "");
    setEditImagenPreview(com.imagen || null);
    setEditImagenFile(null);
  }

  function cerrarModalEdicion() {
    if (guardando) return;
    if (editImagenPreview && editImagenFile) {
      URL.revokeObjectURL(editImagenPreview);
    }
    setComunicadoEditando(null);
    setEditTitulo("");
    setEditDescripcion("");
    setEditCategoriaId("");
    setEditImagenPreview(null);
    setEditImagenFile(null);
  }

  function handleImagenEdicion(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditImagenFile(file);
    setEditImagenPreview(URL.createObjectURL(file));
  }

  function quitarImagenEdicion() {
    if (editImagenPreview && editImagenFile) {
      URL.revokeObjectURL(editImagenPreview);
    }
    setEditImagenFile(null);
    setEditImagenPreview(null);
  }

  async function handleGuardarEdicion(e) {
    e.preventDefault();
    if (!editTitulo.trim()) {
      return toast.error("El título es obligatorio");
    }
    if (!editCategoriaId) {
      return toast.error("Debes seleccionar una categoría");
    }

    setGuardando(true);
    try {
      let finalImagen = editImagenPreview;

      // Si seleccionó un nuevo archivo local, lo subimos
      if (editImagenFile) {
        const upRes = await uploadImage(editImagenFile);
        if (upRes.ok) {
          finalImagen = upRes.url;
        } else {
          toast.error("Error al subir la imagen adjunta");
          setGuardando(false);
          return;
        }
      }

      const cleanDesc = isRichTextEmpty(editDescripcion) ? null : sanitizeRichText(editDescripcion);
      const payload = {
        titulo: editTitulo.trim(),
        descripcion: cleanDesc,
        id_categoria: Number(editCategoriaId),
        imagen: finalImagen || null,
      };

      const res = await apiClient.put(`/comunicados/${comunicadoEditando.id}`, payload);
      if (res.data?.ok) {
        const catSeleccionada = categorias.find(c => Number(c.id) === Number(editCategoriaId));
        setComunicados(prev => prev.map(c => {
          if (c.id === comunicadoEditando.id) {
            return {
              ...c,
              titulo: payload.titulo,
              descripcion: payload.descripcion,
              categoriaId: payload.id_categoria,
              categoriaNombre: catSeleccionada ? catSeleccionada.nombre : c.categoriaNombre,
              imagen: payload.imagen,
            };
          }
          return c;
        }));
        toast.success("Comunicado actualizado exitosamente");
        cerrarModalEdicion();
      } else {
        toast.error(res.data?.mensaje || "Error al actualizar comunicado");
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al actualizar el comunicado");
    } finally {
      setGuardando(false);
    }
  }

  async function handleConfirmarEliminar() {
    if (!comunicadoAEliminar) return;
    setEliminando(true);
    try {
      const res = await apiClient.delete(`/comunicados/${comunicadoAEliminar.id}`);
      if (res.data?.ok) {
        setComunicados(prev => prev.filter(c => c.id !== comunicadoAEliminar.id));
        toast.success("Comunicado eliminado exitosamente");
        setComunicadoAEliminar(null);
      } else {
        toast.error(res.data?.mensaje || "Error al eliminar comunicado");
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al eliminar comunicado");
    } finally {
      setEliminando(false);
    }
  }

  const filtrados = filtroCategoria === "todas"
    ? comunicados
    : comunicados.filter(c => String(c.categoriaId) === filtroCategoria);

  return (
    <div className="inst-comunicados-page">
      {/* Header Unificado Comunicados */}
      <PageHeader
        title="Comunicados"
        description="Información oficial emitida por la institución."
        action={
          <button
            className="btn-primary-report shrink-0 cursor-pointer"
            onClick={() => router.push("/institucion/comunicados/nuevo")}
          >
            <PlusCircle size={16} />
            <span>Nuevo comunicado</span>
          </button>
        }
      />

      {/* Barra de Filtros Unificada */}
      <div className="mb-5 rounded-2xl border border-border bg-surface p-3 sm:px-4 sm:py-3 shadow-2xs">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3 flex-1">
            {/* Filtro por Categoría */}
            <div className="w-full sm:w-auto min-w-[200px]">
              <label className="block text-xs font-semibold text-fg-muted mb-1">
                Categoría
              </label>
              <CategoriaDropdown
                categorias={categorias}
                value={filtroCategoria === "todas" ? null : Number(filtroCategoria)}
                onChange={(catId) => setFiltroCategoria(catId ? String(catId) : "todas")}
                showAllOption={true}
                allOptionLabel="Todas las categorías"
                placeholder="Todas las categorías"
                triggerClassName="w-full sm:w-[220px]"
                menuClassName="left-0 w-full sm:w-[240px]"
              />
            </div>

            {/* Botón Limpiar filtro */}
            {filtroCategoria !== "todas" && (
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => setFiltroCategoria("todas")}
                  className="h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors bg-surface-sunken text-fg hover:bg-border cursor-pointer border border-border"
                >
                  <X size={12} className="shrink-0" />
                  <span>Limpiar filtro</span>
                </button>
              </div>
            )}
          </div>

          {/* Contador de resultados */}
          <div className="text-xs text-fg-muted shrink-0 pb-1.5 font-medium">
            {filtrados.length === 1
              ? "1 comunicado oficial"
              : `${filtrados.length} comunicados oficiales`}
          </div>
        </div>
      </div>

      {loading ? (
        <ComunicadoGridSkeleton count={3} />
      ) : error ? (
        <ErrorStateBanner message={error} onRetry={() => window.location.reload()} />
      ) : filtrados.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title={filtroCategoria !== "todas" ? "Sin comunicados en esta categoría" : "No hay comunicados publicados"}
          description={filtroCategoria !== "todas" ? "Probá seleccionando otra categoría o emití un nuevo comunicado oficial." : "Tu institución todavía no publicó avisos o comunicados para la comunidad."}
          actionLabel={filtroCategoria !== "todas" ? "Limpiar filtro" : "Crear comunicado"}
          onAction={filtroCategoria !== "todas" ? () => setFiltroCategoria("todas") : () => router.push("/institucion/comunicados/nuevo")}
        />
      ) : (
        <div className="inst-comunicados-list">
          {filtrados.map(com => {
            const estadoConf = ESTADO_CONFIG[com.estado] ?? ESTADO_CONFIG.publicado;
            const Icon = estadoConf.icon;
            return (
              <article key={com.id} className="inst-com-card flex flex-col justify-between">
                <div>
                  <div className="inst-com-card-top flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`inst-com-badge ${estadoConf.cls}`}>
                        <Icon size={12} /> {estadoConf.label}
                      </span>
                      {com.categoriaNombre && (
                        <span className="inst-com-categoria">{com.categoriaNombre}</span>
                      )}
                    </div>

                    {/* Botonera de Gestión Institucional */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => abrirModalEdicion(com)}
                        className="p-1.5 text-fg-muted hover:text-primary-fg hover:bg-surface-sunken rounded-lg transition-colors cursor-pointer"
                        title="Editar comunicado"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setComunicadoAEliminar(com)}
                        className="p-1.5 text-fg-muted hover:text-danger hover:bg-danger-subtle rounded-lg transition-colors cursor-pointer"
                        title="Eliminar comunicado"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <h3 className="inst-com-title text-base font-bold text-fg mb-1.5">{com.titulo}</h3>

                  {com.imagen && (
                    <div className="relative w-full h-36 rounded-xl overflow-hidden border border-border my-2.5 bg-surface-sunken">
                      <Image src={com.imagen} alt={com.titulo} fill unoptimized className="object-cover" />
                    </div>
                  )}

                  {com.descripcion && (
                    <RichTextContent
                      html={com.descripcion}
                      className="inst-com-desc text-xs text-fg-secondary line-clamp-3 leading-relaxed mb-3"
                    />
                  )}
                </div>

                <div className="inst-com-footer pt-2.5 border-t border-border flex items-center justify-between text-xs text-fg-muted mt-2">
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} />
                    <span>{tiempoRelativo(com.fecha_creacion)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => abrirModalEdicion(com)}
                    className="text-xs font-semibold text-primary-fg hover:underline cursor-pointer"
                  >
                    Editar
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal para editar comunicado */}
      <Modal
        isOpen={Boolean(comunicadoEditando)}
        onClose={guardando ? undefined : cerrarModalEdicion}
        title="Editar comunicado"
        icon={<Pencil size={18} />}
        maxWidth="lg"
        closeOnBackdrop={!guardando}
        closeOnEscape={!guardando}
        showCloseButton={!guardando}
      >
        {comunicadoEditando && (
          <form onSubmit={handleGuardarEdicion} className="space-y-4">
            <Input
              label="Título del comunicado"
              required
              value={editTitulo}
              onChange={(e) => setEditTitulo(e.target.value)}
              maxLength={200}
              placeholder="Título oficial del comunicado..."
              helperText={`${editTitulo.length}/200`}
            />

            <div className="space-y-1.5">
              <span className="block text-label text-fg">
                Categoría <span className="text-danger">*</span>
              </span>
              <CategoriaDropdown
                categorias={categorias}
                value={editCategoriaId ? Number(editCategoriaId) : null}
                onChange={(catId) => setEditCategoriaId(catId ? Number(catId) : "")}
                placeholder="Seleccioná una categoría..."
                triggerClassName="w-full"
                menuClassName="left-0 w-full"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-label text-fg">Contenido o detalle</span>
              <RichTextEditor
                key={comunicadoEditando.id}
                value={editDescripcion}
                onChange={setEditDescripcion}
                placeholder="Informá con claridad a los vecinos..."
                minHeightClass="min-h-[120px]"
                maxHeightClass="max-h-[200px]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-label text-fg">
                Imagen o banner <span className="text-fg-muted font-normal">(opcional)</span>
              </span>
              {editImagenPreview ? (
                <div className="relative w-full h-40 rounded-control overflow-hidden border border-border bg-surface-sunken">
                  <Image src={editImagenPreview} alt="Vista previa de la imagen" fill unoptimized className="object-cover" />
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={quitarImagenEdicion}
                    aria-label="Quitar imagen"
                    className="absolute top-2 right-2 size-9"
                  >
                    <X size={16} />
                  </Button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-control border border-dashed border-border-input hover:border-primary bg-surface-sunken cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-focus-ring">
                  <ImageIcon size={24} className="text-fg-muted" aria-hidden="true" />
                  <span className="text-caption text-fg-secondary">Hacé clic para adjuntar imagen</span>
                  <span className="text-xs text-fg-muted">JPG, PNG o WebP hasta 5MB</span>
                  <input type="file" accept="image/*" className="sr-only" onChange={handleImagenEdicion} />
                </label>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-4 border-t border-border">
              <Button variant="ghost" onClick={cerrarModalEdicion} disabled={guardando}>
                Cancelar
              </Button>
              <Button type="submit" loading={guardando} loadingText="Guardando..." disabled={!editTitulo.trim()}>
                Guardar cambios
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Confirmación para eliminar comunicado */}
      <ConfirmModal
        isOpen={Boolean(comunicadoAEliminar)}
        onClose={() => setComunicadoAEliminar(null)}
        onConfirm={handleConfirmarEliminar}
        variant="danger"
        title="¿Eliminar comunicado?"
        description={
          <>
            Estás a punto de eliminar <strong className="text-fg">&ldquo;{comunicadoAEliminar?.titulo}&rdquo;</strong>.
            Esta publicación desaparecerá del feed público y de tu panel. Esta acción no se puede deshacer.
          </>
        }
        confirmText="Sí, eliminar"
        loading={eliminando}
        loadingText="Eliminando..."
        maxWidth="sm"
      />
    </div>
  );
}
