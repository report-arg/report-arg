import React from "react";
import { render, screen, waitFor, act } from "@testing-library/react";
import { TextDecoder as NodeTextDecoder, TextEncoder as NodeTextEncoder } from "util";
import apiClient from "@/services/apiClient";
import { NotificationProvider, useReclamoNotificationSync } from "@/context/NotificationContext";
import ReclamoDetallePage from "@/app/ciudadano/reclamos/[id]/page";
import InstitucionReclamoDetallePage from "@/app/institucion/reclamos/[id]/page";

if (typeof global.TextDecoder === "undefined") {
  global.TextDecoder = NodeTextDecoder;
}

jest.mock("@/services/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
  },
}));

let mockSessionData = {
  data: {
    user: { id: 10, role: "ciudadano", name: "Laura Gómez" },
    accessToken: "token-test",
  },
  status: "authenticated",
};

jest.mock("next-auth/react", () => ({
  useSession: () => mockSessionData,
}));

jest.mock("next/navigation", () => ({
  useParams: () => ({ id: "42" }),
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
}));

jest.mock("@/context/CiudadanoCiudadContext", () => ({
  useCiudadanoCiudad: () => ({ esVisitante: false }),
}));

jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn(), info: jest.fn(), warning: jest.fn() },
}));

function createSseMockStream() {
  const encoder = new NodeTextEncoder();
  let controllerRef = null;
  let closed = false;

  const body = {
    getReader() {
      const queue = [];
      let resolvePending = null;
      controllerRef = {
        push(text) {
          const chunk = encoder.encode(text);
          if (resolvePending) {
            const r = resolvePending;
            resolvePending = null;
            r({ done: false, value: chunk });
          } else {
            queue.push(chunk);
          }
        },
        close() {
          closed = true;
          if (resolvePending) {
            const r = resolvePending;
            resolvePending = null;
            r({ done: true, value: undefined });
          }
        },
      };
      return {
        read() {
          if (queue.length > 0) return Promise.resolve({ done: false, value: queue.shift() });
          if (closed) return Promise.resolve({ done: true, value: undefined });
          return new Promise((resolve) => {
            resolvePending = resolve;
          });
        },
      };
    },
  };

  return {
    response: { ok: true, status: 200, body },
    pushEvent(eventName, payload) {
      controllerRef?.push(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
    },
    close() {
      controllerRef?.close();
    },
  };
}

describe("Sincronización SSE en tiempo real en el detalle del reclamo", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSessionData = {
      data: {
        user: { id: 10, role: "ciudadano", name: "Laura Gómez" },
        accessToken: "token-test",
      },
      status: "authenticated",
    };
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test("useReclamoNotificationSync solo dispara el callback cuando el evento SSE corresponde al reclamo actual", async () => {
    const stream = createSseMockStream();
    global.fetch = jest.fn().mockResolvedValue(stream.response);
    apiClient.get.mockResolvedValue({ data: { ok: true, data: [], noLeidas: 0 } });

    const onSync = jest.fn();
    function Probe() {
      useReclamoNotificationSync(42, onSync);
      return null;
    }

    render(
      <NotificationProvider>
        <Probe />
      </NotificationProvider>
    );

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    act(() => {
      stream.pushEvent("notification", { id: 1, id_reclamo: 99, tipo: "CLAIM_STATUS_CHANGED" });
    });
    expect(onSync).not.toHaveBeenCalled();

    act(() => {
      stream.pushEvent("notification", { id: 2, id_reclamo: 42, tipo: "CLAIM_STATUS_CHANGED" });
      stream.pushEvent("notification_updated", { id: 3, id_reclamo: 42, tipo: "CLAIM_UPDATE" });
    });

    await waitFor(() => expect(onSync).toHaveBeenCalledTimes(2));
    await act(async () => {
      stream.close();
    });
  });

  test("Detalle ciudadano: actualiza estado en vivo sin mostrar skeleton al recibir notificación SSE del reclamo", async () => {
    const stream = createSseMockStream();
    global.fetch = jest.fn().mockResolvedValue(stream.response);

    apiClient.get.mockImplementation((url) => {
      if (url.startsWith("/notificaciones")) {
        return Promise.resolve({ data: { ok: true, data: [], noLeidas: 0 } });
      }
      if (url === "/reclamos/42") {
        const callCount = apiClient.get.mock.calls.filter(([u]) => u === "/reclamos/42").length;
        return Promise.resolve({
          data: {
            ok: true,
            data: {
              id: 42,
              id_usuario: 10,
              titulo: "Luminaria apagada en esquina",
              descripcion: "Falta luz hace tres días.",
              estado: callCount === 1 ? "Pendiente" : "En revisión",
              visibilidad: "publico",
              categoriaNombre: "Alumbrado público",
              institucionNombre: "Municipalidad de Viale",
              fecha_creacion: "2026-12-16T10:00:00.000Z",
              fecha_ultimo_cambio_estado: "2026-12-16T10:00:00.000Z",
              historial: [],
              actualizaciones: [],
              afectadosCount: 0,
            },
          },
        });
      }
      return Promise.resolve({ data: { ok: true, data: [] } });
    });

    render(
      <NotificationProvider>
        <ReclamoDetallePage />
      </NotificationProvider>
    );

    expect(await screen.findByText("Luminaria apagada en esquina")).toBeInTheDocument();
    expect(screen.getByText(/esperando revisión inicial/i)).toBeInTheDocument();

    act(() => {
      stream.pushEvent("notification", {
        id: 50,
        id_reclamo: 42,
        tipo: "CLAIM_STATUS_CHANGED",
      });
    });

    await waitFor(() => {
      expect(screen.getByText(/está evaluando tu reclamo/i)).toBeInTheDocument();
    });
    expect(screen.getByText("Luminaria apagada en esquina")).toBeInTheDocument();
    await act(async () => {
      stream.close();
    });
  });

  test("Detalle institución: refresca actualizaciones en vivo al recibir notificación SSE del reclamo", async () => {
    const stream = createSseMockStream();
    global.fetch = jest.fn().mockResolvedValue(stream.response);
    mockSessionData = {
      data: {
        user: { id: 20, role: "institucion", name: "Municipalidad de Viale" },
        accessToken: "token-inst",
      },
      status: "authenticated",
    };

    apiClient.get.mockImplementation((url) => {
      if (url.startsWith("/notificaciones")) {
        return Promise.resolve({ data: { ok: true, data: [], noLeidas: 0 } });
      }
      if (url === "/reclamos/42") {
        const callCount = apiClient.get.mock.calls.filter(([u]) => u === "/reclamos/42").length;
        return Promise.resolve({
          data: {
            ok: true,
            data: {
              id: 42,
              id_usuario: 10,
              titulo: "Bache en Av. San Martín",
              descripcion: "Peligro para autos y motos.",
              estado: "Pendiente",
              visibilidad: "publico",
              categoriaNombre: "Obras viales",
              institucionNombre: "Municipalidad de Viale",
              fecha_creacion: "2026-12-16T10:00:00.000Z",
              fecha_ultimo_cambio_estado: "2026-12-16T10:00:00.000Z",
              historial: [],
              actualizaciones:
                callCount === 1
                  ? []
                  : [
                      {
                        id: 9,
                        tipo_autor: "ciudadano",
                        autorNombre: "Laura Gómez",
                        texto: "Sumo foto nueva de la esquina",
                        fecha_creacion: "2026-12-16T10:05:00.000Z",
                      },
                    ],
              afectadosCount: 0,
            },
          },
        });
      }
      return Promise.resolve({ data: { ok: true, data: [] } });
    });

    render(
      <NotificationProvider>
        <InstitucionReclamoDetallePage />
      </NotificationProvider>
    );

    expect(await screen.findByText("Bache en Av. San Martín")).toBeInTheDocument();

    act(() => {
      stream.pushEvent("notification_updated", {
        id: 51,
        id_reclamo: 42,
        tipo: "CLAIM_UPDATE",
      });
    });

    expect(await screen.findByText("Sumo foto nueva de la esquina")).toBeInTheDocument();
    await act(async () => {
      stream.close();
    });
  });
});
