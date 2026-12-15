"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Camera, User, Mail, MapPin, Lock, LogOut, Save, Eye, EyeOff, ArrowLeft, Building2, Phone } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/services/apiClient";
import { uploadImage } from "@/services/uploadService";
import { authService } from "@/services/authService";
import { Alert, Avatar, Button, Card, ConfirmModal, FormCardSkeleton, Input, Modal } from "@/components/ui";
import { cerrarSesion } from "@/utils/cerrarSesion";
import { FEATURE_FLAGS } from "@/utils/constants";

const PROVEEDORES_SOCIALES = { google: "Google", facebook: "Facebook" };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PERSON_NAME_REGEX = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/;

function normalizarPerfil(form) {
  return Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      typeof value === "string" ? value.trim().replace(/\s{2,}/g, " ") : value,
    ])
  );
}

// El nombre de una institución es un solo dato: no se separa en nombre y apellido.
function datosFormulario(u) {
  const esInstitucion = u.rol === "institucion";
  const [primerNombre = "", ...resto] = (u.nombre || "").split(" ");
  return {
    nombre: esInstitucion ? u.nombre || "" : u.nombre_ciudadano || primerNombre,
    apellido: esInstitucion ? "" : u.apellido || resto.join(" "),
    email: u.email || "",
    provincia: u.provincia || u.provincia_declarada || "",
    ciudad: u.ciudad || u.ciudad_declarada || "",
    zona: u.zona || "",
    telefono: u.telefono || "",
    direccion: u.direccion || "",
    tipo: u.tipo || "",
    foto: u.foto || null,
  };
}

// Muestra el motivo que devuelve la API; si no hubo respuesta, es un problema de conexión.
function mensajeDeError(err, alternativa = "Error de conexión") {
  return err?.response?.data?.mensaje || err?.response?.data?.error || alternativa;
}

function validarPerfil(form, esInstitucion) {
  const etiquetaNombre = esInstitucion ? "El nombre de la institución" : "El nombre";
  if (form.nombre.length < 2 || form.nombre.length > 100) return `${etiquetaNombre} debe tener entre 2 y 100 caracteres.`;
  if (!esInstitucion && !PERSON_NAME_REGEX.test(form.nombre)) return "El nombre solo puede contener letras, espacios, apóstrofes o guiones.";
  if (!esInstitucion && (form.apellido.length < 2 || form.apellido.length > 100 || !PERSON_NAME_REGEX.test(form.apellido))) {
    return "El apellido debe tener entre 2 y 100 caracteres y solo contener letras, espacios, apóstrofes o guiones.";
  }
  if (!EMAIL_REGEX.test(form.email)) return "Ingresá un correo electrónico válido.";

  // La zona es opcional: solo se controla el largo si se completó.
  if (form.zona && form.zona.length > 100) return "La zona o barrio no puede superar los 100 caracteres.";

  if (esInstitucion) {
    for (const [campo, etiqueta] of [["provincia", "La provincia"], ["ciudad", "La ciudad"]]) {
      if (form[campo].length < 2 || form[campo].length > 100) return `${etiqueta} debe tener entre 2 y 100 caracteres.`;
    }
    if (form.tipo.length < 2 || form.tipo.length > 100) return "El tipo de institución debe tener entre 2 y 100 caracteres.";
    if (!/^[0-9+() -]{7,25}$/.test(form.telefono)) return "Ingresá un teléfono válido (entre 7 y 25 caracteres).";
    if (form.direccion.length < 5 || form.direccion.length > 160) return "La dirección debe tener entre 5 y 160 caracteres.";
  }
  return null;
}

export default function ProfilePage({ embedded = false, fallbackHref = "/" }) {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const fileRef = useRef(null);

  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ nombre: "", apellido: "", email: "", provincia: "", ciudad: "", zona: "", telefono: "", direccion: "", tipo: "", foto: null });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [confirmSave, setConfirmSave] = useState(false);

  const [pwdModal, setPwdModal] = useState(false);
  const [pwd, setPwd] = useState({ actual: "", nueva: "", confirmar: "" });
  const [pwdVis, setPwdVis] = useState({ actual: false, nueva: false, confirmar: false });
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState({ type: "", text: "" });
  const [enlaceEnviando, setEnlaceEnviando] = useState(false);

  const sessionUserId = session?.user?.id;

  useEffect(() => {
    if (status === "loading") return;
    if (!sessionUserId) { router.push("/login"); return; }

    apiClient.get("/auth/me")
      .then(r => r.data)
      .then(d => {
        if (d.ok) {
          const u = d.data;
          setPerfil(u);
          setPreview(u.foto || null);
          setForm(datosFormulario(u));
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [sessionUserId, status, router]);

  async function handleFoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    setMsg({ type: "", text: "" });
    try {
      const data = await uploadImage(file);
      if (data.ok) {
        setForm(prev => ({ ...prev, foto: data.url }));
      } else {
        setMsg({ type: "error", text: data.mensaje || "Error al subir la imagen" });
      }
    } catch (err) {
      setMsg({ type: "error", text: mensajeDeError(err, "Error de conexión al subir imagen") });
    } finally {
      setUploading(false);
    }
  }

  function handleGuardar(e) {
    e.preventDefault();
    const formNormalizado = normalizarPerfil(form);
    const errorValidacion = validarPerfil(formNormalizado, perfil?.rol === "institucion");
    if (errorValidacion) {
      setMsg({ type: "error", text: errorValidacion });
      return;
    }
    setConfirmSave(true);
  }

  async function confirmarGuardado() {
    const formNormalizado = normalizarPerfil(form);
    const errorValidacion = validarPerfil(formNormalizado, perfil?.rol === "institucion");
    if (errorValidacion) {
      setConfirmSave(false);
      setMsg({ type: "error", text: errorValidacion });
      return;
    }
    setSaving(true);
    setMsg({ type: "", text: "" });
    try {
      // El correo es la identidad de acceso: su modificación requiere un
      // flujo de verificación específico y no viaja en este formulario.
      // El administrador no tiene datos de residencia: no se envían.
      const { email: _email, provincia, ciudad, zona, ...resto } = formNormalizado;
      const datosActualizables = esAdmin ? resto : { ...resto, provincia, ciudad, zona };
      const res = await apiClient.patch("/auth/me/perfil", datosActualizables);
      const data = res.data;
      if (data.ok) {
        const nombreActualizado = perfil?.rol === "institucion"
          ? formNormalizado.nombre
          : `${formNormalizado.nombre} ${formNormalizado.apellido}`.trim();

        setMsg({ type: "ok", text: "Perfil actualizado correctamente" });
        setForm(formNormalizado);
        setPerfil(prev => ({ ...prev, ...datosActualizables, nombre: nombreActualizado }));

        // Actualiza la sesión que consume la barra de navegación sin requerir
        // cerrar sesión ni recargar la página.
        try {
          await update({
            name: nombreActualizado,
            email: perfil?.email,
            foto: formNormalizado.foto,
          });
        } catch {
          // El perfil ya quedó persistido. En la próxima carga se consulta
          // nuevamente /auth/me.
        }
      } else {
        setMsg({ type: "error", text: data.mensaje || "Error al guardar" });
      }
    } catch (err) {
      setMsg({ type: "error", text: mensajeDeError(err) });
    } finally {
      setSaving(false);
      setConfirmSave(false);
    }
  }

  function handleCancelar() {
    if (perfil) {
      setForm(datosFormulario(perfil));
      setPreview(perfil.foto || null);
    }
    if (fileRef.current) fileRef.current.value = "";
    setMsg({ type: "", text: "" });
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  async function handleCambiarPassword(e) {
    e.preventDefault();
    setPwdMsg({ type: "", text: "" });
    if (pwd.nueva !== pwd.confirmar)
      return setPwdMsg({ type: "error", text: "Las contraseñas no coinciden" });
    if (pwd.nueva.length < 8)
      return setPwdMsg({ type: "error", text: "La nueva contraseña debe tener al menos 8 caracteres" });
    setPwdSaving(true);
    try {
      const res = await apiClient.post("/auth/me/cambiar-password", { passwordActual: pwd.actual, passwordNueva: pwd.nueva });
      const data = res.data;
      if (data.ok) {
        toast.success("Contraseña actualizada correctamente.");
        setPwd({ actual: "", nueva: "", confirmar: "" });
        setPwdMsg({ type: "", text: "" });
        setPwdModal(false);
      } else {
        setPwdMsg({ type: "error", text: data.mensaje });
      }
    } catch (err) {
      setPwdMsg({ type: "error", text: mensajeDeError(err) });
    } finally {
      setPwdSaving(false);
    }
  }

  // Las cuentas creadas con Google o Facebook no conocen una contraseña actual:
  // la crean desde el enlace que se envía a su correo.
  async function handleCrearPassword() {
    setEnlaceEnviando(true);
    try {
      await authService.requestPasswordReset(perfil.email);
      toast.success("Te enviamos un enlace a tu correo para crear la contraseña.");
    } catch (err) {
      toast.error(mensajeDeError(err, "No pudimos enviar el enlace. Intentá nuevamente."));
    } finally {
      setEnlaceEnviando(false);
    }
  }

  const proveedorSocial = PROVEEDORES_SOCIALES[perfil?.auth_provider];
  const idFormateado = perfil ? `ARG-${String(perfil.id).padStart(5, "0")}` : "—";
  const esInstitucion = perfil?.rol === "institucion";
  const esAdmin = perfil?.rol === "admin";

  const mensaje = (m) => m.text && (
    <Alert tone={m.type === "ok" ? "success" : "danger"}>
      {m.text}
    </Alert>
  );
  const campo = (key) => ({ value: form[key], onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })), required: true });
  const fijo = (key) => ({ value: form[key], readOnly: true, disabled: true });

  const contenido = loading ? (
    <FormCardSkeleton fields={6} />
  ) : (
    <div className="flex flex-col gap-5">
      <Card>
        <form onSubmit={handleGuardar} className="space-y-5">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-3 md:min-w-36">
              <div className="relative">
                <Avatar name={`${form.nombre} ${form.apellido}`.trim() || "Usuario"} src={preview} className="size-28 text-display ring-4 ring-primary-subtle" />
                <Button
                  variant="primary"
                  size="icon"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  aria-label="Cambiar foto de perfil"
                  className="absolute bottom-0 right-0 size-9 rounded-full ring-2 ring-surface"
                >
                  <Camera size={16} />
                </Button>
                <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={handleFoto} />
              </div>
              {uploading && <p className="m-0 text-caption text-fg-muted" role="status">Subiendo...</p>}
              <div className="text-center">
                <p className="m-0 text-heading text-fg">{`${form.nombre} ${form.apellido}`.trim() || "—"}</p>
                <p className="m-0 text-caption text-fg-muted">{idFormateado}</p>
              </div>
              <div className="text-center">
                <p className="m-0 text-heading text-primary-fg">{perfil?.reportes ?? 0}</p>
                <p className="m-0 text-micro uppercase text-fg-muted">Reportes</p>
              </div>
            </div>

            {/* Formulario */}
            <div className="flex-1 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label={esInstitucion ? "Nombre de la institución" : "Nombre"} leftIcon={<User size={16} />} {...campo("nombre")} />
                {!esInstitucion && <Input label="Apellido" leftIcon={<User size={16} />} {...campo("apellido")} />}
                <Input label="Email (verificado)" type="email" leftIcon={<Mail size={16} />} {...fijo("email")} />
                {esInstitucion && <Input label="Tipo de institución" leftIcon={<Building2 size={16} />} {...campo("tipo")} />}
                {esInstitucion && <Input label="Teléfono" type="tel" leftIcon={<Phone size={16} />} {...campo("telefono")} />}
                {!esAdmin && <Input label={esInstitucion ? "Provincia operativa (fija)" : "Provincia de residencia (fija)"} leftIcon={<MapPin size={16} />} {...fijo("provincia")} />}
                {!esAdmin && <Input label={esInstitucion ? "Ciudad operativa (fija)" : "Ciudad de residencia (fija)"} leftIcon={<MapPin size={16} />} {...fijo("ciudad")} />}
                {!esAdmin && FEATURE_FLAGS.SHOW_ZONA_FIELD && (
                  <Input label="Zona / barrio (opcional)" leftIcon={<MapPin size={16} />} maxLength={100} {...campo("zona")} required={false} />
                )}
                {esInstitucion && <Input label="Dirección" leftIcon={<MapPin size={16} />} {...campo("direccion")} />}
              </div>
              {!esAdmin && <p className="mt-3 mb-0 text-caption text-fg-muted">
                {esInstitucion
                  ? "La ciudad y provincia operativa declaradas en el registro institucional no pueden modificarse libremente desde el perfil."
                  : "La ciudad y provincia de residencia declaradas en el registro no se modifican desde el perfil. Podés consultar hasta 3 ciudades adicionales de interés desde tu panel ciudadano."}
              </p>}
            </div>
          </div>

          {mensaje(msg)}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
            <Button variant="secondary" onClick={handleCancelar}>Cancelar</Button>
            <Button type="submit" loading={saving} loadingText="Guardando..." leftIcon={<Save size={16} />}>Guardar cambios</Button>
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card padding="sm" className="flex flex-wrap items-center gap-4">
          <span className="size-10 rounded-md bg-primary-subtle text-primary-fg flex items-center justify-center shrink-0"><Lock size={18} /></span>
          <div className="flex-1 min-w-40">
            <p className="m-0 text-label text-fg">Seguridad de acceso</p>
            <p className="m-0 text-caption text-fg-muted">
              {proveedorSocial
                ? `Ingresás con ${proveedorSocial}. Si querés usar contraseña, te enviamos un enlace a tu correo.`
                : "Cambiá tu contraseña periódicamente."}
            </p>
          </div>
          {proveedorSocial ? (
            <Button variant="outline" size="sm" className="w-full sm:w-auto" loading={enlaceEnviando} loadingText="Enviando..." onClick={handleCrearPassword}>
              Crear contraseña
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => { setPwdModal(true); setPwdMsg({ type: "", text: "" }); }}>
              Cambiar contraseña
            </Button>
          )}
        </Card>
        <Card padding="sm" className="flex flex-wrap items-center gap-4">
          <span className="size-10 rounded-md bg-danger-subtle text-danger flex items-center justify-center shrink-0"><LogOut size={18} /></span>
          <div className="flex-1 min-w-40">
            <p className="m-0 text-label text-fg">Sesión de usuario</p>
            <p className="m-0 text-caption text-fg-muted">Desconectá este dispositivo.</p>
          </div>
          <Button variant="danger" size="sm" className="w-full sm:w-auto" onClick={() => cerrarSesion()}>Cerrar sesión</Button>
        </Card>
      </div>
    </div>
  );

  return (
    <div className={embedded ? "" : "min-h-screen bg-bg"}>
      {!embedded && (
        <header className="bg-surface border-b border-border px-4 sm:px-6 py-3 flex items-center gap-3">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={16} />} onClick={() => router.push(fallbackHref)}>Volver</Button>
          <h1 className="m-0 text-label text-fg">Edición de perfil</h1>
        </header>
      )}
      <div className={embedded ? "" : "max-w-4xl mx-auto px-4 sm:px-5 py-8"}>{contenido}</div>

      <ConfirmModal
        isOpen={confirmSave}
        onClose={() => setConfirmSave(false)}
        onConfirm={confirmarGuardado}
        title="¿Guardar cambios?"
        description="Se actualizarán los datos de tu perfil. Podés revisarlos antes de confirmar."
        confirmText="Sí, guardar"
        cancelText="Cancelar"
        loading={saving}
        loadingText="Guardando..."
      />

      <Modal isOpen={pwdModal} onClose={() => !pwdSaving && setPwdModal(false)} title="Cambiar contraseña" icon={<Lock size={18} />} maxWidth="sm">
        <form onSubmit={handleCambiarPassword} className="space-y-4">
          {[
            { key: "actual", label: "Contraseña actual", autoComplete: "current-password" },
            { key: "nueva", label: "Nueva contraseña", autoComplete: "new-password" },
            { key: "confirmar", label: "Confirmar nueva contraseña", autoComplete: "new-password" },
          ].map(({ key, label, autoComplete }) => (
            <Input
              key={key}
              label={label}
              type={pwdVis[key] ? "text" : "password"}
              autoComplete={autoComplete}
              value={pwd[key]}
              onChange={(e) => setPwd((p) => ({ ...p, [key]: e.target.value }))}
              rightElement={
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  onClick={() => setPwdVis((p) => ({ ...p, [key]: !p[key] }))}
                  aria-label={pwdVis[key] ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
                  aria-pressed={pwdVis[key]}
                >
                  {pwdVis[key] ? <EyeOff size={16} /> : <Eye size={16} />}
                </Button>
              }
            />
          ))}
          {mensaje(pwdMsg)}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-4 border-t border-border">
            <Button variant="ghost" onClick={() => setPwdModal(false)} disabled={pwdSaving}>Cancelar</Button>
            <Button type="submit" loading={pwdSaving} loadingText="Guardando...">Actualizar</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
