import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import EstadoCiudadSolicitudView from "@/components/ciudades/EstadoCiudadSolicitudView";
import { authService } from "@/services/authService";

const mockUseSession = jest.fn();

jest.mock("next-auth/react", () => ({
  useSession: () => mockUseSession(),
  signOut: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
  }),
}));

jest.mock("@/services/authService", () => ({
  authService: {
    getEstadoActivacionCiudad: jest.fn(),
    solicitarActivacionCiudad: jest.fn(),
  },
}));

jest.mock("@/services/apiClient", () => ({
  __esModule: true,
  default: {
    put: jest.fn(),
    post: jest.fn(),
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
    mockUseSession.mockReturnValue({
      data: { user: { id: 20, role: "ciudadano", name: "Ana Pérez", email: "ana@test.com" } },
      status: "authenticated",
      update: jest.fn(),
    });
  });

  test("Ciudad inactiva: muestra explicación y permite enviar solicitud de activación", async () => {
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
            solicitudes_pendientes_localidad: 0,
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
            solicitudes_pendientes_localidad: 1,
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

    const textarea = screen.getByLabelText(/Mensaje o contexto adicional/i);
    fireEvent.change(textarea, { target: { value: "Queremos activar nuestra ciudad." } });

    const submitBtn = screen.getByRole("button", { name: /Enviar solicitud de activación/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(authService.solicitarActivacionCiudad).toHaveBeenCalledWith({
        ciudad: "Paraná",
        provincia: "Entre Ríos",
        comentario: "Queremos activar nuestra ciudad.",
        postula_principal: false,
      });
    });

    expect(
      await screen.findByText(/Tu solicitud para Paraná está en revisión/i)
    ).toBeInTheDocument();
  });

  test("Solicitud pendiente: muestra estado en revisión y no muestra formulario duplicado", async () => {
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

    render(<EstadoCiudadSolicitudView />);

    expect(
      await screen.findByText(/Tu solicitud para Paraná está en revisión/i)
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Enviar solicitud/i })).not.toBeInTheDocument();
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
      screen.getByRole("button", { name: /Enviar solicitud de activación/i })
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

  test("Error del backend al enviar la solicitud: muestra alerta y conserva el texto ingresado", async () => {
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

    const textarea = screen.getByLabelText(/Mensaje o contexto adicional/i);
    fireEvent.change(textarea, { target: { value: "Necesitamos reactivarla pronto." } });

    fireEvent.click(screen.getByRole("button", { name: /Solicitar reactivación/i }));

    expect(
      await screen.findByText(/Ya tenés una solicitud pendiente en revisión\./i)
    ).toBeInTheDocument();
    expect(textarea).toHaveValue("Necesitamos reactivarla pronto.");
  });
});

