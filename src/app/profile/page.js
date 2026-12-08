"use client";

import "@/styles/admin-dash.css";
import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Camera, User, Mail, MapPin, Lock, LogOut, Save, X, Eye, EyeOff, ArrowLeft } from "lucide-react";
import apiClient from "@/services/apiClient";
import { uploadImage } from "@/services/uploadService";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { FormCardSkeleton } from "@/components/ui";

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

function validarPerfil(form, esInstitucion) {
  const etiquetaNombre = esInstitucion ? "El nombre de la institución" : "El nombre";
  if (form.nombre.length < 2 || form.nombre.length > 100) return `${etiquetaNombre} debe tener entre 2 y 100 caracteres.`;
  if (!esInstitucion && !PERSON_NAME_REGEX.test(form.nombre)) return "El nombre solo puede contener letras, espacios, apóstrofes o guiones.";
  if (!esInstitucion && (form.apellido.length < 2 || form.apellido.length > 100 || !PERSON_NAME_REGEX.test(form.apellido))) {
    return "El apellido debe tener entre 2 y 100 caracteres y solo contener letras, espacios, apóstrofes o guiones.";
  }
  if (!EMAIL_REGEX.test(form.email)) return "Ingresá un correo electrónico válido.";

  for (const [campo, etiqueta] of [["zona", "La zona o barrio"]]) {
    if (form[campo].length < 2 || form[campo].length > 100) return `${etiqueta} debe tener entre 2 y 100 caracteres.`;
  }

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

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user?.id) { router.push("/login"); return; }

    apiClient.get("/auth/me")
      .then(r => r.data)
      .then(d => {
        if (d.ok) {
          const u = d.data;
          setPerfil(u);
          setPreview(u.foto || null);
          setForm({
            nombre: u.nombre_ciudadano || u.nombre?.split(" ")[0] || "",
            apellido: u.apellido || u.nombre?.split(" ").slice(1).join(" ") || "",
            email: u.email || "",
            provincia: u.provincia || u.provincia_declarada || "",
            ciudad: u.ciudad || u.ciudad_declarada || "",
            zona: u.zona || "",
            telefono: u.telefono || "",
            direccion: u.direccion || "",
            tipo: u.tipo || "",
            foto: u.foto || null,
          });
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [session, status, router]);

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
    } catch {
      setMsg({ type: "error", text: "Error de conexión al subir imagen" });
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
      const { email: _email, ...datosActualizables } = formNormalizado;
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
    } catch {
      setMsg({ type: "error", text: "Error de conexión" });
    } finally {
      setSaving(false);
      setConfirmSave(false);
    }
  }

  function handleCancelar() {
    if (!perfil) return;
    setForm({
      nombre: perfil.nombre_ciudadano || perfil.nombre?.split(" ")[0] || "",
      apellido: perfil.apellido || perfil.nombre?.split(" ").slice(1).join(" ") || "",
      email: perfil.email || "",
      provincia: perfil.provincia || perfil.provincia_declarada || "",
      ciudad: perfil.ciudad || perfil.ciudad_declarada || "",
      zona: perfil.zona || "",
      telefono: perfil.telefono || "",
      direccion: perfil.direccion || "",
      tipo: perfil.tipo || "",
      foto: perfil.foto || null,
    });
    setPreview(perfil.foto || null);
    setMsg({ type: "", text: "" });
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
        setPwdMsg({ type: "ok", text: "Contraseña actualizada correctamente" });
        setPwd({ actual: "", nueva: "", confirmar: "" });
        setTimeout(() => { setPwdModal(false); setPwdMsg({ type: "", text: "" }); }, 1500);
      } else {
        setPwdMsg({ type: "error", text: data.mensaje });
      }
    } catch {
      setPwdMsg({ type: "error", text: "Error de conexión" });
    } finally {
      setPwdSaving(false);
    }
  }

  const iniciales = (`${form.nombre} ${form.apellido}`.trim() || "?").split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
  const idFormateado = perfil ? `ARG-${String(perfil.id).padStart(5, "0")}` : "—";
  const esInstitucion = perfil?.rol === "institucion";

  if (loading) return (
    <div style={{ minHeight: embedded ? "auto" : "100vh", background: "#f4f6fb" }}>
      {!embedded && <div style={{ background: "#fff", borderBottom: "1px solid #e5e9f5", padding: "14px 24px", height: 52 }} />}
      <div style={{ maxWidth: 860, margin: embedded ? "0 auto" : "32px auto", padding: "0 20px" }}>
        <FormCardSkeleton fields={6} />
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: embedded ? "auto" : "100vh", background: "#f4f6fb", fontFamily: "'Inter', Arial, sans-serif" }}>

      {/* Header */}
      {!embedded && <div style={{ background: "#fff", borderBottom: "1px solid #e5e9f5", padding: "14px 24px", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={() => router.push(fallbackHref)}
          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, color: "#2D3A8C", fontSize: 13, fontWeight: 600 }}>
          <ArrowLeft size={16} /> Volver
        </button>
        <span style={{ color: "#e5e9f5" }}>|</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>Edición de Perfil</span>
      </div>}

      <div style={{ maxWidth: 860, margin: embedded ? "0 auto" : "32px auto", padding: "0 20px", display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Tarjeta principal */}
        <div style={{ background: "#fff", border: "1px solid #e5e9f5", borderRadius: 12, padding: 32 }}>
          <form onSubmit={handleGuardar}>
            <div className="profile-main-row">

              {/* Avatar */}
              <div className="profile-avatar-col">
                <div style={{ position: "relative" }}>
                  {preview ? (
                    <Image src={preview} alt="avatar" width={110} height={110} unoptimized
                      style={{ borderRadius: "50%", objectFit: "cover", border: "3px solid #c7d2fe" }} />
                  ) : (
                    <div style={{
                      width: 110, height: 110, borderRadius: "50%", background: "#2D3A8C", color: "#fff",
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: "bold"
                    }}>
                      {iniciales}
                    </div>
                  )}
                  <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
                    style={{
                      position: "absolute", bottom: 4, right: 4, width: 30, height: 30, borderRadius: "50%",
                      background: "#2D3A8C", border: "2px solid #fff", display: "flex", alignItems: "center",
                      justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 6px rgba(0,0,0,0.2)"
                    }}>
                    <Camera size={14} color="#fff" />
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFoto} />
                </div>
                {uploading && <p style={{ margin: 0, fontSize: 11, color: "#888" }}>Subiendo...</p>}
                <div style={{ textAlign: "center" }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: "#2D3A8C" }}>
                    {`${form.nombre} ${form.apellido}`.trim() || "—"}
                  </p>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: "#888" }}>{idFormateado}</p>
                </div>
                <div style={{ textAlign: "center" }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 18, color: "#2D3A8C" }}>{perfil?.reportes ?? 0}</p>
                  <p style={{ margin: 0, fontSize: 10, color: "#888", letterSpacing: 0.5 }}>REPORTES</p>
                </div>
              </div>

              {/* Formulario */}
              <div className="profile-form-col">
                <div className="profile-form-grid">
                  <FormField label={esInstitucion ? "NOMBRE DE LA INSTITUCIÓN" : "NOMBRE"} icon={<User size={14} />} value={form.nombre} onChange={v => setForm(p => ({ ...p, nombre: v }))} />
                  {!esInstitucion && <FormField label="APELLIDO" icon={<User size={14} />} value={form.apellido} onChange={v => setForm(p => ({ ...p, apellido: v }))} />}
                  <FormField label="EMAIL (VERIFICADO)" icon={<Mail size={14} />} value={form.email} onChange={() => {}} type="email" readOnly />
                  {esInstitucion && <FormField label="TIPO DE INSTITUCIÓN" icon={<User size={14} />} value={form.tipo} onChange={v => setForm(p => ({ ...p, tipo: v }))} />}
                  {esInstitucion && <FormField label="TELÉFONO" icon={<Mail size={14} />} value={form.telefono} onChange={v => setForm(p => ({ ...p, telefono: v }))} />}
                  <FormField
                    label={esInstitucion ? "PROVINCIA OPERATIVA (FIJA)" : "PROVINCIA DE RESIDENCIA (FIJA)"}
                    icon={<MapPin size={14} />}
                    value={form.provincia}
                    onChange={() => {}}
                    readOnly={true}
                  />
                  <FormField
                    label={esInstitucion ? "CIUDAD OPERATIVA (FIJA)" : "CIUDAD DE RESIDENCIA (FIJA)"}
                    icon={<MapPin size={14} />}
                    value={form.ciudad}
                    onChange={() => {}}
                    readOnly={true}
                  />
                  <FormField label="ZONA / BARRIO" icon={<MapPin size={14} />} value={form.zona} onChange={v => setForm(p => ({ ...p, zona: v }))} />
                  {esInstitucion && <FormField label="DIRECCIÓN" icon={<MapPin size={14} />} value={form.direccion} onChange={v => setForm(p => ({ ...p, direccion: v }))} />}
                </div>
                <p style={{ marginTop: 10, marginBottom: 0, fontSize: 12, color: "#64748b" }}>
                  {esInstitucion
                    ? "La ciudad y provincia operativa declaradas en el registro institucional no pueden modificarse libremente desde el perfil."
                    : "La ciudad y provincia de residencia declaradas en el registro no se modifican desde el perfil. Podés consultar hasta 3 ciudades adicionales de interés desde tu panel ciudadano."}
                </p>
              </div>
            </div>

            {msg.text && (
              <div style={{
                marginTop: 16, padding: "10px 14px", borderRadius: 8, fontSize: 13,
                background: msg.type === "ok" ? "#e6f4ea" : "#fee2e2",
                color: msg.type === "ok" ? "#1A7A3C" : "#ef4444",
                border: `1px solid ${msg.type === "ok" ? "#bbf7d0" : "#fecaca"}`
              }}>
                {msg.text}
              </div>
            )}

            <div className="profile-form-actions">
              <button type="button" onClick={handleCancelar}
                style={{
                  padding: "9px 22px", borderRadius: 8, border: "1px solid #e5e9f5",
                  background: "#fff", fontSize: 13, cursor: "pointer", color: "#1a1a2e"
                }}>
                Cancelar
              </button>
              <button type="submit" disabled={saving}
                style={{
                  padding: "9px 22px", borderRadius: 8, border: "none",
                  background: saving ? "#aaa" : "#2D3A8C", color: "#fff",
                  fontSize: 13, fontWeight: 600, cursor: saving ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", gap: 6
                }}>
                <Save size={14} /> {saving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        </div>

        {/* Fila inferior */}
        <div className="profile-cards-row">
          <div style={{ background: "#fff", border: "1px solid #e5e9f5", borderRadius: 12, padding: "20px 24px" }}
            className="profile-action-card">
            <div style={{
              width: 40, height: 40, borderRadius: 10, background: "#f0f4ff",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
            }}>
              <Lock size={18} style={{ color: "#2D3A8C" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: "0 0 2px", fontWeight: 600, fontSize: 14, color: "#333" }}>Seguridad de Acceso</p>
              <p style={{ margin: 0, fontSize: 12, color: "#888" }}>Cambiá tu contraseña periódicamente.</p>
            </div>
            <button onClick={() => { setPwdModal(true); setPwdMsg({ type: "", text: "" }); }}
              style={{
                padding: "8px 14px", borderRadius: 8, border: "1px solid #2D3A8C",
                background: "#fff", color: "#2D3A8C", fontSize: 12, fontWeight: 700,
                cursor: "pointer", whiteSpace: "nowrap"
              }}>
              CAMBIAR CONTRASEÑA
            </button>
          </div>

          <div style={{ background: "#fff", border: "1px solid #e5e9f5", borderRadius: 12, padding: "20px 24px" }}
            className="profile-action-card">
            <div style={{
              width: 40, height: 40, borderRadius: 10, background: "#fff5f5",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
            }}>
              <LogOut size={18} style={{ color: "#ef4444" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: "0 0 2px", fontWeight: 600, fontSize: 14, color: "#333" }}>Sesión de Usuario</p>
              <p style={{ margin: 0, fontSize: 12, color: "#888" }}>Desconectá este dispositivo.</p>
            </div>
            <button onClick={async () => {
              if (typeof window !== "undefined") {
                try {
                  const keys = [];
                  for (let i = 0; i < window.sessionStorage.length; i += 1) {
                    const k = window.sessionStorage.key(i);
                    if (k && (k.startsWith("reportarg_ciudad_contexto_") || k === "reportarg_inst_perfil")) {
                      keys.push(k);
                    }
                  }
                  keys.forEach((k) => window.sessionStorage.removeItem(k));
                } catch {}
              }
              await signOut({ redirect: false });
              window.location.href = "/login";
            }}
              style={{
                padding: "8px 14px", borderRadius: 8, border: "none",
                background: "#ef4444", color: "#fff", fontSize: 12, fontWeight: 700,
                cursor: "pointer", whiteSpace: "nowrap"
              }}>
              CERRAR SESIÓN
            </button>
          </div>
        </div>
      </div>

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

      {/* Modal cambiar contraseña */}
      {pwdModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
          <div style={{ background: "#fff", borderRadius: 12, width: "100%", maxWidth: 420, padding: 28, margin: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#333" }}>Cambiar Contraseña</h3>
              <button onClick={() => setPwdModal(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#888" }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCambiarPassword} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { key: "actual", label: "Contraseña actual" },
                { key: "nueva", label: "Nueva contraseña" },
                { key: "confirmar", label: "Confirmar nueva contraseña" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label style={{ fontSize: 11, color: "#888", letterSpacing: 0.5, display: "block", marginBottom: 4 }}>
                    {label.toUpperCase()}
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={pwdVis[key] ? "text" : "password"}
                      value={pwd[key]}
                      onChange={e => setPwd(p => ({ ...p, [key]: e.target.value }))}
                      style={{
                        width: "100%", padding: "9px 36px 9px 12px", borderRadius: 8,
                        border: "1px solid #e5e9f5", fontSize: 13, boxSizing: "border-box", outline: "none"
                      }}
                    />
                    <button type="button" onClick={() => setPwdVis(p => ({ ...p, [key]: !p[key] }))}
                      style={{
                        position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
                        background: "none", border: "none", cursor: "pointer", color: "#888"
                      }}>
                      {pwdVis[key] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              ))}
              {pwdMsg.text && (
                <div style={{
                  padding: "8px 12px", borderRadius: 8, fontSize: 12,
                  background: pwdMsg.type === "ok" ? "#e6f4ea" : "#fee2e2",
                  color: pwdMsg.type === "ok" ? "#1A7A3C" : "#ef4444"
                }}>
                  {pwdMsg.text}
                </div>
              )}
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                <button type="button" onClick={() => setPwdModal(false)}
                  style={{
                    padding: "8px 18px", borderRadius: 8, border: "1px solid #e5e9f5",
                    background: "#fff", fontSize: 13, cursor: "pointer"
                  }}>
                  Cancelar
                </button>
                <button type="submit" disabled={pwdSaving}
                  style={{
                    padding: "8px 18px", borderRadius: 8, border: "none",
                    background: pwdSaving ? "#aaa" : "#2D3A8C", color: "#fff",
                    fontSize: 13, fontWeight: 600, cursor: pwdSaving ? "not-allowed" : "pointer"
                  }}>
                  {pwdSaving ? "Guardando..." : "Actualizar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({ label, icon, value, onChange, type = "text", inputMode, maxLength, readOnly = false }) {
  return (
    <div>
      <label style={{ fontSize: 11, color: "#888", letterSpacing: 0.5, display: "block", marginBottom: 4 }}>
        {label}
      </label>
      <div style={{ position: "relative" }}>
        <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#888" }}>
          {icon}
        </span>
        <input
          type={type}
          required={!readOnly}
          readOnly={readOnly}
          disabled={readOnly}
          inputMode={inputMode}
          maxLength={maxLength}
          value={value}
          onChange={e => !readOnly && onChange(e.target.value)}
          style={{
            width: "100%", padding: "9px 12px 9px 32px", borderRadius: 8,
            border: "1px solid #e5e9f5", fontSize: 13, color: readOnly ? "#64748b" : "#1a1a2e",
            background: readOnly ? "#f8fafc" : "#fff", outline: "none", boxSizing: "border-box",
            cursor: readOnly ? "not-allowed" : "text"
          }}
          onFocus={e => { if (!readOnly) e.target.style.borderColor = "#2D3A8C"; }}
          onBlur={e => { if (!readOnly) e.target.style.borderColor = "#e5e9f5"; }}
        />
      </div>
    </div>
  );
}
