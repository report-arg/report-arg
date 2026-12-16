"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import apiClient from "@/services/apiClient";
import { isNotificationRevoked } from "@/components/notifications/notificationRegistry";

const NotificationContext = createContext(null);

const API_BASE = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/api`;
const MAX_BACKOFF_MS = 30000;

function parseSseBlock(block) {
  const lines = block.split(/\r?\n/);
  let event = "message";
  const dataLines = [];

  for (const line of lines) {
    if (!line || line.startsWith(":")) continue;
    if (line.startsWith("event:")) {
      event = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trim());
    }
  }

  if (dataLines.length === 0) return null;
  const rawData = dataLines.join("\n");
  try {
    return { event, data: JSON.parse(rawData) };
  } catch {
    return { event, data: rawData };
  }
}

export function NotificationProvider({ children }) {
  const { data: session, status } = useSession();
  const accessToken = session?.accessToken || null;
  const userId = session?.user?.id || null;

  const [notifs, setNotifs] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);

  const retryCountRef = useRef(0);
  const retryTimerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const listenersRef = useRef(new Set());

  const subscribe = useCallback((listener) => {
    if (typeof listener !== "function") return () => {};
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const refresh = useCallback(
    async ({ limite = 50, filtro } = {}) => {
      if (!userId || !accessToken) return;
      setLoading(true);
      try {
        let url = `/notificaciones?limite=${limite}`;
        if (filtro && filtro !== "todas") {
          url += `&filtro=${encodeURIComponent(filtro)}`;
        }
        const res = await apiClient.get(url);
        if (res.data?.ok) {
          setNotifs(res.data.data || []);
          if (typeof res.data.noLeidas === "number") {
            setUnreadCount(res.data.noLeidas);
          }
        }
      } catch {
        // Silenciar errores transitorios de red en refresh
      } finally {
        setLoading(false);
      }
    },
    [userId, accessToken]
  );

  // Cargar estado inicial cuando hay sesión activa
  useEffect(() => {
    if (status === "authenticated" && userId && accessToken) {
      refresh();
    } else if (status === "unauthenticated") {
      setNotifs([]);
      setUnreadCount(0);
      setConnected(false);
    }
  }, [status, userId, accessToken, refresh]);

  // Conexión única SSE vía fetch streaming con reconexión automática con backoff
  useEffect(() => {
    if (status !== "authenticated" || !userId || !accessToken) {
      return undefined;
    }

    let cancelled = false;

    const notifyListeners = (payload, eventName) => {
      listenersRef.current.forEach((listener) => {
        try {
          listener(payload, eventName);
        } catch {
          // No interrumpir otros suscriptores ante un error aislado
        }
      });
    };

    const handleSseEvent = (evt) => {
      if (!evt) return;
      if (evt.event === "notification" && evt.data) {
        setNotifs((prev) => {
          const exists = prev.some((item) => item.id === evt.data.id);
          if (exists) {
            return prev.map((item) => (item.id === evt.data.id ? evt.data : item));
          }
          return [evt.data, ...prev];
        });
        notifyListeners(evt.data, evt.event);
      } else if (evt.event === "notification_updated" && evt.data) {
        setNotifs((prev) => {
          const exists = prev.some((item) => item.id === evt.data.id);
          const updated = exists
            ? prev.map((item) => (item.id === evt.data.id ? { ...item, ...evt.data } : item))
            : [evt.data, ...prev];
          return [...updated].sort((a, b) => {
            const da = new Date(a.fecha_modificacion || a.fecha_creacion || a.fecha || 0).getTime();
            const db = new Date(b.fecha_modificacion || b.fecha_creacion || b.fecha || 0).getTime();
            return db - da;
          });
        });
        notifyListeners(evt.data, evt.event);
      } else if (evt.event === "unread_count" && typeof evt.data?.noLeidas === "number") {
        setUnreadCount(evt.data.noLeidas);
      }
    };

    const connect = async () => {
      if (cancelled) return;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch(`${API_BASE}/notificaciones/stream`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "text/event-stream",
          },
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok || !response.body) {
          throw new Error(`SSE status ${response.status}`);
        }

        retryCountRef.current = 0;
        setConnected(true);

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        while (!cancelled) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const parts = buffer.split(/\r?\n\r?\n/);
          buffer = parts.pop() || "";

          for (const block of parts) {
            if (block.trim()) {
              handleSseEvent(parseSseBlock(block));
            }
          }
        }
      } catch (err) {
        if (cancelled || err?.name === "AbortError") return;
      } finally {
        if (!cancelled) {
          setConnected(false);
          const attempt = retryCountRef.current;
          const delay = Math.min(MAX_BACKOFF_MS, 1000 * Math.pow(2, attempt));
          retryCountRef.current = attempt + 1;
          retryTimerRef.current = setTimeout(connect, delay);
        }
      }
    };

    connect();

    return () => {
      cancelled = true;
      setConnected(false);
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [status, userId, accessToken]);

  const markAsRead = useCallback(async (id) => {
    let wasUnread = false;
    setNotifs((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          wasUnread = !item.leida;
          return { ...item, leida: true };
        }
        return item;
      })
    );
    if (wasUnread) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }

    try {
      await apiClient.patch(`/notificaciones/${id}/leida`);
    } catch (err) {
      if (wasUnread) {
        setNotifs((prev) =>
          prev.map((item) => (item.id === id ? { ...item, leida: false } : item))
        );
        setUnreadCount((prev) => prev + 1);
      }
      throw err;
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    const previousNotifs = notifs;
    const previousCount = unreadCount;

    setNotifs((prev) => prev.map((item) => ({ ...item, leida: true })));
    setUnreadCount(0);

    try {
      await apiClient.patch("/notificaciones/leidas");
    } catch (err) {
      setNotifs(previousNotifs);
      setUnreadCount(previousCount);
      throw err;
    }
  }, [notifs, unreadCount]);

  const markLocalAsRevoked = useCallback((id) => {
    setNotifs((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const wasUnreadActive = !item.leida && !isNotificationRevoked(item);
        if (wasUnreadActive) {
          setUnreadCount((c) => Math.max(0, c - 1));
        }
        return {
          ...item,
          status: "REVOKED",
          is_stale: true,
          recursoDisponible: false,
          leida: true,
        };
      })
    );
  }, []);

  const value = useMemo(
    () => ({
      notifs,
      unreadCount,
      loading,
      connected,
      refresh,
      markAsRead,
      markAllAsRead,
      markLocalAsRevoked,
      subscribe,
    }),
    [notifs, unreadCount, loading, connected, refresh, markAsRead, markAllAsRead, markLocalAsRevoked, subscribe]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

const FALLBACK_CONTEXT = {
  notifs: [],
  unreadCount: 0,
  loading: false,
  connected: false,
  refresh: async () => {},
  markAsRead: async () => {},
  markAllAsRead: async () => {},
  markLocalAsRevoked: () => {},
  subscribe: () => () => {},
};

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  return ctx || FALLBACK_CONTEXT;
}

/**
 * Suscribe una vista de detalle de reclamo a eventos SSE entrantes
 * para refrescar silenciosamente cuando llega una notificación del mismo reclamo.
 */
export function useReclamoNotificationSync(reclamoId, onSync) {
  const { subscribe } = useNotifications();
  const onSyncRef = useRef(onSync);

  useEffect(() => {
    onSyncRef.current = onSync;
  }, [onSync]);

  useEffect(() => {
    const targetId = Number(reclamoId);
    if (!Number.isFinite(targetId) || targetId <= 0) return undefined;

    return subscribe((notif) => {
      if (Number(notif?.id_reclamo) === targetId) {
        onSyncRef.current?.(notif);
      }
    });
  }, [reclamoId, subscribe]);
}
