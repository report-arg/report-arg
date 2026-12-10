import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import EstadoCiudadSolicitudView from "@/components/ciudades/EstadoCiudadSolicitudView";
import SolicitudesActivacionTab from "@/components/admin/ciudades/SolicitudesActivacionTab";
import InstitucionApproveModal from "@/components/admin/instituciones/InstitucionApproveModal";
import InstitucionLayout from "@/app/institucion/layout";
import InstitucionHome from "@/app/institucion/page";
import apiClient from "@/services/apiClient";
import { authService } from "@/services/authService";
import { toast } from "sonner";

const mockUseSession = jest.fn();
const mockUseNotifications = jest.fn(() => ({
  notifs: [],
  unreadCount: 0,
  loading: false,
  refresh: jest.fn(),
  markAsRead: jest.fn(),
  markAllAsRead: jest.fn(),
  markLocalAsRevoked: jest.fn(),
}));
const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock("next-auth/react", () => ({
  useSession: () => mockUseSession(),
  signOut: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    refresh: jest.fn(),
  }),
  usePathname: () => "/institucion",
}));

jest.mock("@/context/NotificationContext", () => ({
  useNotifications: () => mockUseNotifications(),
}));

jest.mock("@/services/authService", () => ({
  authService: {
    getEstadoActivacionCiudad: jest.fn(),
    solicitarActivacionCiudad: jest.fn(),
    getCiudadesActivas: jest.fn(),
    cambiarContextoCiudad: jest.fn(),
  },
}));

jest.mock("@/services/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    put: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}));

jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  },
}));

describe("CITY-05 — Pantalla reutilizable EstadoCiudadSolicitudView", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.sessionStorage.clear();
    mockUseSession.mockReturnValue({
      data: { user: { id: 20, role: "ciudadano", name: "Ana Pérez", email: "ana@test.com" } },
      status: "authenticated",
      update: jest.fn(),
    });
    authService.getCiudadesActivas.mockResolvedValue({
      ok: true,
      data: [{ id: 1, nombre: "Viale", provincia: "Entre Ríos" }],
    });
  });

  test("Ciudad inactiva: muestra contador de personas, botón directo sin textarea y permite solicitar activación", async () => {
    authService.getEstadoActivacionCiudad
      .mockResolvedValueOnce({
        ok: true,
        data: {
          autenticado: true,
          rol: "ciudadano",
          contexto: "ciudad_inactiva",
          ciudad: {
            id: null,
            nombre: "Paraná",
            provincia: "Entre Ríos",
            activa: false,
            existe_en_padron: true,
            tipo_solicitud_sugerido: "activacion",
            solicitudes_pendientes_localidad: 5,
          },
          institucion: null,
          solicitud_actual: null,
          historial_solicitudes: [],
          puede_solicitar_activacion: true,
          puede_explorar_visitante: true,
        },
      })
      .mockResolvedValueOnce({
        ok: true,
        data: {
          autenticado: true,
          rol: "ciudadano",
          contexto: "solicitud_pendiente",
          ciudad: {
            id: null,
            nombre: "Paraná",
            provincia: "Entre Ríos",
            activa: false,
            existe_en_padron: true,
            tipo_solicitud_sugerido: "activacion",
            solicitudes_pendientes_localidad: 6,
          },
          solicitud_actual: {
            id: 1,
            tipo_solicitud: "activacion",
            estado: "pendiente",
            fecha_creacion: "2026-12-05T12:00:00.000Z",
          },
          historial_solicitudes: [],
          puede_solicitar_activacion: false,
          puede_explorar_visitante: true,
        },
      });

    authService.solicitarActivacionCiudad.mockResolvedValueOnce({
      ok: true,
      mensaje: "Solicitud enviada correctamente.",
      data: { id: 1, estado: "pendiente" },
    });

    render(<EstadoCiudadSolicitudView initialCiudad="Paraná" initialProvincia="Entre Ríos" />);

    expect(
      await screen.findByText(/Paraná todavía no está activa en ReportARG/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/personas ya solicitaron activar Paraná/i)).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

    const submitBtn = screen.getByRole("button", { name: /Solicitar activación de Paraná/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(authService.solicitarActivacionCiudad).toHaveBeenCalledWith({
        ciudad: "Paraná",
        provincia: "Entre Ríos",
        postula_principal: false,
      });
    });

    expect(
      await screen.findByText(/Tu solicitud para Paraná está en revisión/i)
    ).toBeInTheDocument();
  });

  test("Ciudadano puede elegir una ciudad activa e ingresar como visitante", async () => {
    authService.getEstadoActivacionCiudad.mockResolvedValueOnce({
      ok: true,
      data: {
        autenticado: true,
        rol: "ciudadano",
        contexto: "solicitud_pendiente",
        ciudad: {
          id: 5,
          nombre: "Paraná",
          provincia: "Entre Ríos",
          activa: false,
          existe_en_padron: true,
          tipo_solicitud_sugerido: "activacion",
          solicitudes_pendientes_localidad: 3,
        },
        solicitud_actual: {
          id: 7,
          tipo_solicitud: "activacion",
          estado: "pendiente",
          fecha_creacion: "2026-12-04T15:00:00.000Z",
        },
        historial_solicitudes: [],
        puede_solicitar_activacion: false,
        puede_explorar_visitante: true,
      },
    });

    authService.cambiarContextoCiudad.mockResolvedValueOnce({
      ok: true,
      data: {
        ciudad_seleccionada: { id: 1, nombre: "Viale", provincia: "Entre Ríos", activa: true },
        es_residencia: false,
        es_visitante: true,
      },
    });

    render(<EstadoCiudadSolicitudView />);

    expect(await screen.findByText(/Ingresá a la app como visitante/i)).toBeInTheDocument();

    const trigger = await screen.findByRole("combobox", { name: /Ciudad activa disponible/i });
    fireEvent.click(trigger);
    fireEvent.click(await screen.findByText("Viale, Entre Ríos"));

    const enterBtn = screen.getByRole("button", { name: /Ingresar como visitante/i });
    fireEvent.click(enterBtn);

    await waitFor(() => {
      expect(authService.cambiarContextoCiudad).toHaveBeenCalledWith(1);
      expect(window.sessionStorage.getItem("reportarg_ciudad_contexto_20")).toBe("1");
      expect(mockPush).toHaveBeenCalledWith("/ciudadano");
    });
  });

  test("Solicitud rechazada: muestra el motivo en solo lectura y permite enviar nueva solicitud", async () => {
    authService.getEstadoActivacionCiudad.mockResolvedValueOnce({
      ok: true,
      data: {
        autenticado: true,
        rol: "ciudadano",
        contexto: "solicitud_rechazada",
        ciudad: {
          id: 5,
          nombre: "Paraná",
          provincia: "Entre Ríos",
          activa: false,
          existe_en_padron: true,
          tipo_solicitud_sugerido: "activacion",
          solicitudes_pendientes_localidad: 0,
        },
        solicitud_actual: {
          id: 8,
          tipo_solicitud: "activacion",
          estado: "rechazada",
          motivo_rechazo: "Falta institución principal registrada en la ciudad.",
          fecha_resolucion: "2026-12-03T12:00:00.000Z",
        },
        historial_solicitudes: [
          {
            id: 8,
            tipo_solicitud: "activacion",
            estado: "rechazada",
            motivo_rechazo: "Falta institución principal registrada en la ciudad.",
            fecha_creacion: "2026-12-01T12:00:00.000Z",
          },
        ],
        puede_solicitar_activacion: true,
        puede_explorar_visitante: true,
      },
    });

    render(<EstadoCiudadSolicitudView />);

    expect(
      await screen.findByText(/La solicitud para Paraná no fue aprobada/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/“Falta institución principal registrada en la ciudad\.”/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Solicitar activación de Paraná/i })
    ).toBeInTheDocument();
  });

  test("Institución rechazada: muestra motivo, permite nueva solicitud y nunca muestra opciones de visitante", async () => {
    mockUseSession.mockReturnValue({
      data: { user: { id: 30, role: "institucion", name: "Municipio Test", email: "muni@test.gob.ar" } },
      status: "authenticated",
      update: jest.fn(),
    });

    authService.getEstadoActivacionCiudad.mockResolvedValueOnce({
      ok: true,
      data: {
        autenticado: true,
        rol: "institucion",
        contexto: "institucion_rechazada",
        ciudad: {
          id: 5,
          nombre: "Paraná",
          provincia: "Entre Ríos",
          activa: false,
          existe_en_padron: true,
          tipo_solicitud_sugerido: "activacion",
          solicitudes_pendientes_localidad: 2,
        },
        institucion: {
          id_institucion: 9,
          nombre: "Municipio Test",
          tipo: "municipio",
          email: "muni@test.gob.ar",
          ciudad: "Paraná",
          provincia: "Entre Ríos",
          verificada: false,
          status: "rejected",
          motivo_rechazo: "Documentación de CUIT incompleta.",
          fecha_rechazo: "2026-12-05T10:00:00.000Z",
        },
        solicitud_actual: null,
        historial_solicitudes: [],
        puede_solicitar_activacion: true,
        puede_explorar_visitante: false,
      },
    });

    render(<EstadoCiudadSolicitudView />);

    expect(
      await screen.findByText(/Solicitud institucional rechazada/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Documentación de CUIT incompleta\./i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Corregir datos y volver a solicitar como institución/i })
    ).toBeInTheDocument();
    expect(screen.queryByText(/visitante/i)).not.toBeInTheDocument();
  });

  test("Error del backend al enviar la solicitud: muestra alerta de error", async () => {
    authService.getEstadoActivacionCiudad.mockResolvedValueOnce({
      ok: true,
      data: {
        autenticado: true,
        rol: "ciudadano",
        contexto: "ciudad_desactivada",
        ciudad: {
          id: 5,
          nombre: "Paraná",
          provincia: "Entre Ríos",
          activa: false,
          existe_en_padron: true,
          tipo_solicitud_sugerido: "reactivacion",
          solicitudes_pendientes_localidad: 1,
        },
        solicitud_actual: null,
        historial_solicitudes: [],
        puede_solicitar_activacion: true,
        puede_explorar_visitante: true,
      },
    });

    authService.solicitarActivacionCiudad.mockRejectedValueOnce({
      response: { data: { mensaje: "Ya tenés una solicitud pendiente en revisión." } },
    });

    render(<EstadoCiudadSolicitudView />);

    expect(
      await screen.findByText(/Paraná se encuentra temporalmente inactiva/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Solicitar reactivación de Paraná/i }));

    expect(
      await screen.findByText(/Ya tenés una solicitud pendiente en revisión\./i)
    ).toBeInTheDocument();
  });
});

describe("Bandeja administrativa de Activación de Ciudades (agrupada) y verificación con activación opcional", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("SolicitudesActivacionTab muestra 1 fila por ciudad, sin botón Rechazar, y permite activar directamente", async () => {
    const onStatsChange = jest.fn();
    const onVerificarInstitucion = jest.fn();

    apiClient.get.mockResolvedValue({
      data: {
        ok: true,
        data: [
          {
            key: "crespo||entre ríos",
            id_ciudad: 7,
            nombre_ciudad: "Crespo",
            provincia: "Entre Ríos",
            tipo_solicitud: "activacion",
            estado: "pendiente",
            total_solicitudes: 12,
            ciudadanos_count: 10,
            instituciones_count: 2,
            postulantes_principal_count: 1,
            estado_preparacion: "lista_para_activar",
            instituciones_verificadas: [
              {
                id: 44,
                nombre: "Municipalidad de Crespo",
                tipo: "municipio",
                es_principal: false,
                postula_principal: true,
              },
            ],
            instituciones_pendientes: [],
            solicitantes: [
              {
                id_solicitud: 1,
                tipo_solicitante: "institucion",
                nombre: "Municipalidad de Crespo",
                postula_principal: true,
              },
            ],
          },
          {
            key: "nogoyá||entre ríos",
            id_ciudad: 9,
            nombre_ciudad: "Nogoyá",
            provincia: "Entre Ríos",
            tipo_solicitud: "activacion",
            estado: "pendiente",
            total_solicitudes: 4,
            ciudadanos_count: 3,
            instituciones_count: 1,
            postulantes_principal_count: 0,
            estado_preparacion: "pendiente_verificacion",
            instituciones_verificadas: [],
            instituciones_pendientes: [
              {
                id: 55,
                nombre: "Municipio de Nogoyá",
                email: "muni@nogoya.gob.ar",
                id_ciudad: 9,
                ciudad_nombre: "Nogoyá",
                ciudad_activa: 0,
                postula_principal: false,
              },
            ],
            solicitantes: [],
          },
        ],
        stats: {
          ciudades_pendientes: 2,
          ciudades_aprobadas: 1,
          ciudades_listas: 1,
        },
      },
    });

    apiClient.patch.mockResolvedValueOnce({
      data: { ok: true, mensaje: "La ciudad Crespo fue activada correctamente." },
    });

    render(
      <SolicitudesActivacionTab
        onStatsChange={onStatsChange}
        onVerificarInstitucion={onVerificarInstitucion}
      />
    );

    expect(await screen.findByText(/Crespo, Entre Ríos/i)).toBeInTheDocument();
    expect(screen.getByText(/12 solicitudes/i)).toBeInTheDocument();
    expect(screen.getByText(/10 ciudadanos · 2 instituciones/i)).toBeInTheDocument();
    expect(screen.getByText(/Postula a principal/i)).toBeInTheDocument();

    // No debe existir botón Rechazar ni pestaña Rechazadas
    expect(screen.queryByRole("button", { name: /Rechazar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Rechazadas/i })).not.toBeInTheDocument();

    // Para Nogoyá (institución pendiente) debe ofrecer Verificar institución
    fireEvent.click(screen.getByRole("button", { name: /Verificar institución/i }));
    expect(onVerificarInstitucion).toHaveBeenCalledWith(
      expect.objectContaining({ id: 55, nombre: "Municipio de Nogoyá" })
    );

    // Para Crespo (lista para activar) abre modal reutilizable y activa directo
    fireEvent.click(screen.getByRole("button", { name: /Activar ciudad/i }));
    expect(await screen.findByText(/Activar ciudad: Crespo/i)).toBeInTheDocument();

    const confirmButtons = screen.getAllByRole("button", { name: /Activar ciudad/i });
    fireEvent.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => {
      expect(apiClient.patch).toHaveBeenCalledWith("/admin/ciudades/7/estado", {
        activa: true,
        id_institucion_principal: 44,
      });
    });
  });

  test("InstitucionApproveModal ofrece activar ciudad inactiva en el mismo paso al marcar principal", async () => {
    const onConfirm = jest.fn().mockResolvedValue(true);

    render(
      <InstitucionApproveModal
        isOpen={true}
        onClose={jest.fn()}
        onConfirm={onConfirm}
        institucion={{
          id: 55,
          nombre: "Municipalidad de Crespo",
          email: "muni@crespo.gob.ar",
          id_ciudad: 7,
          ciudad_nombre: "Crespo",
          ciudad_activa: 0,
          postula_principal: true,
        }}
        categoriasGlobales={[
          { id: 1, nombre: "Alumbrado público" },
          { id: 2, nombre: "Seguridad" },
        ]}
      />
    );

    // Como se postuló a principal, ya aparece marcada, oculta categorías manuales y muestra cobertura automática
    expect(screen.getByText(/Postula a principal/i)).toBeInTheDocument();
    expect(screen.getByText(/Cobertura general automática/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Alumbrado público/i })).not.toBeInTheDocument();

    const chkActivar = screen.getByLabelText(/Activar también la ciudad Crespo ahora/i);
    fireEvent.click(chkActivar);

    fireEvent.click(screen.getByRole("button", { name: /Verificar institución/i }));

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith({
        es_principal: true,
        activar_ciudad: true,
        puede_gestionar_reclamos: true,
        puede_publicar_comunicados: true,
      });
    });
  });

  test("InstitucionApproveModal permite verificar entidad solo para comunicados (ej. escuela) ocultando categorías de reclamos", async () => {
    const onConfirm = jest.fn().mockResolvedValue(true);

    render(
      <InstitucionApproveModal
        isOpen={true}
        onClose={jest.fn()}
        onConfirm={onConfirm}
        institucion={{
          id: 77,
          nombre: "Escuela N° 54",
          email: "escuela54@crespo.edu.ar",
          id_ciudad: 7,
          ciudad_nombre: "Crespo",
          ciudad_activa: 1,
          postula_principal: false,
        }}
        categoriasGlobales={[
          { id: 1, nombre: "Alumbrado público", tipo: "reclamo" },
          { id: 10, nombre: "Información general", tipo: "comunicado" },
        ]}
      />
    );

    // Las categorías de tipo 'comunicado' no deben mezclarse en el selector de reclamos
    expect(screen.getByRole("button", { name: /Alumbrado público/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Información general/i })).not.toBeInTheDocument();

    // Desmarcar Gestionar reclamos → se ocultan las categorías de reclamos
    const chkReclamos = screen.getByLabelText(/Gestionar reclamos/i);
    fireEvent.click(chkReclamos);

    expect(screen.queryByRole("button", { name: /Alumbrado público/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Solo publicación de comunicados oficiales/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Verificar institución/i }));

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith({
        puede_gestionar_reclamos: false,
        puede_publicar_comunicados: true,
      });
    });
  });
});

describe("Ingreso institucional tras verificación administrativa", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  test("Con caché previa pendiente, al verificarse entra directo al inicio sin parpadear la vista de solicitud, muestra toast una vez y conserva la notificación sin leer", async () => {
    const mockUpdate = jest.fn().mockResolvedValue(true);
    const mockMarkAsRead = jest.fn();

    window.sessionStorage.setItem(
      "reportarg_inst_perfil",
      JSON.stringify({
        id_institucion: 15,
        nombre: "Cooperativa de Agua",
        institucion_verificada: 0,
        institucion_status: "pending",
        residencia_activa: true,
      })
    );

    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 50,
          role: "institucion",
          name: "Cooperativa de Agua",
          institucionVerificada: 0,
          ciudadActiva: true,
        },
      },
      status: "authenticated",
      update: mockUpdate,
    });

    mockUseNotifications.mockReturnValue({
      notifs: [
        {
          id: 901,
          tipo: "INSTITUTION_VERIFIED",
          leida: false,
          titulo: "Tu institución fue verificada",
        },
      ],
      unreadCount: 1,
      loading: false,
      refresh: jest.fn(),
      markAsRead: mockMarkAsRead,
      markAllAsRead: jest.fn(),
      markLocalAsRevoked: jest.fn(),
    });

    apiClient.get.mockImplementation(async (url) => {
      if (url === "/auth/me") {
        return {
          data: {
            ok: true,
            data: {
              id: 50,
              id_institucion: 15,
              nombre: "Cooperativa de Agua",
              ciudad_activa: "Viale",
              provincia_activa: "Entre Ríos",
              residencia_activa: true,
              institucion_verificada: true,
              institucion_status: "approved",
              puede_gestionar_reclamos: true,
              puede_publicar_comunicados: true,
            },
          },
        };
      }
      if (url.startsWith("/institucion/reclamos/bandeja")) {
        return { data: { ok: true, data: [] } };
      }
      return { data: { ok: true, data: [] } };
    });

    const { unmount } = render(
      <InstitucionLayout>
        <InstitucionHome />
      </InstitucionLayout>
    );

    // Nunca se monta ni consulta la vista de solicitud de activación
    expect(authService.getEstadoActivacionCiudad).not.toHaveBeenCalled();

    // Ingresa directo al inicio institucional
    expect(await screen.findByText(/Hola, Cooperativa de Agua/i)).toBeInTheDocument();
    expect(authService.getEstadoActivacionCiudad).not.toHaveBeenCalled();

    // Muestra el toast una única vez y NO marca la notificación como leída
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith(
        "¡Tu institución fue verificada! Ya podés operar en tu panel.",
        { id: "inst-verified-901" }
      );
    });
    expect(mockMarkAsRead).not.toHaveBeenCalled();
    expect(mockUpdate).toHaveBeenCalledWith({
      institucionVerificada: 1,
      institucionStatus: "approved",
      ciudadActiva: true,
    });

    // Al recargar mientras la notificación sigue sin leer, no vuelve a repetir el toast
    unmount();
    toast.success.mockClear();

    render(
      <InstitucionLayout>
        <InstitucionHome />
      </InstitucionLayout>
    );

    expect(await screen.findByText(/Hola, Cooperativa de Agua/i)).toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
  });

  test("No dispara el toast si la notificación INSTITUTION_VERIFIED ya fue leída previamente", async () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 50,
          role: "institucion",
          name: "Cooperativa de Agua",
          institucionVerificada: 1,
          ciudadActiva: true,
        },
      },
      status: "authenticated",
      update: jest.fn(),
    });

    mockUseNotifications.mockReturnValue({
      notifs: [
        {
          id: 902,
          tipo: "INSTITUTION_VERIFIED",
          leida: true,
        },
      ],
      unreadCount: 0,
      loading: false,
      refresh: jest.fn(),
      markAsRead: jest.fn(),
      markAllAsRead: jest.fn(),
      markLocalAsRevoked: jest.fn(),
    });

    apiClient.get.mockImplementation(async (url) => {
      if (url === "/auth/me") {
        return {
          data: {
            ok: true,
            data: {
              id: 50,
              id_institucion: 15,
              nombre: "Cooperativa de Agua",
              residencia_activa: true,
              institucion_verificada: true,
              institucion_status: "approved",
            },
          },
        };
      }
      return { data: { ok: true, data: [] } };
    });

    render(
      <InstitucionLayout>
        <InstitucionHome />
      </InstitucionLayout>
    );

    expect(await screen.findByText(/Hola, Cooperativa de Agua/i)).toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
  });
});
