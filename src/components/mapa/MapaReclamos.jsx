"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getEstadoConfig } from "@/utils/reclamoStatus";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const ESTADO_COLOR = {
  "Pendiente":   "#64748b",
  "En revisión": "#6366f1",
  "En proceso":  "#d97706",
  "Resuelto":    "#16a34a",
  "Cancelado":   "#dc2626",
  // Compatibilidad legacy
  recibido:   "#64748b",
  en_proceso: "#d97706",
  resuelto:   "#16a34a",
  rechazado:  "#dc2626",
};

const iconCache = new Map();
let mapInstanceCounter = 0;

function colorIcon(estado) {
  const color = ESTADO_COLOR[estado] || "#2563eb";
  if (iconCache.has(color)) return iconCache.get(color);

  const svg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="24" height="36">
      <path fill="${color}" stroke="white" stroke-width="1.5"
        d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z"/>
      <circle cx="12" cy="12" r="5" fill="white"/>
    </svg>
  `);
  const icon = L.icon({
    iconUrl:    `data:image/svg+xml,${svg}`,
    iconSize:   [24, 36],
    iconAnchor: [12, 36],
    popupAnchor:[0, -36],
  });
  iconCache.set(color, icon);
  return icon;
}

function AutoCenter({ reclamos }) {
  const map = useMap();
  useEffect(() => {
    const validCoords = reclamos
      .map((r) => [Number(r.latitud), Number(r.longitud)])
      .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));
    if (validCoords.length === 0) return;
    try {
      map.fitBounds(validCoords, { padding: [40, 40], maxZoom: 14 });
    } catch {
      // Ignorar si el mapa se está desmontando durante una navegación rápida
    }
  }, [reclamos, map]);
  return null;
}

export default function MapaReclamos({ reclamos = [], height = "100%", defaultCenter = [-34.6037, -58.3816], onMarkerClick }) {
  const [mapKey, setMapKey] = useState(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    // Limpiar cualquier contenedor Leaflet residual antes de crear una nueva instancia
    if (wrapper) {
      wrapper.querySelectorAll(".leaflet-container").forEach((node) => {
        if ("_leaflet_id" in node) {
          delete node._leaflet_id;
        }
      });
    }

    mapInstanceCounter += 1;
    setMapKey(mapInstanceCounter);

    return () => {
      setMapKey(null);
    };
  }, []);

  return (
    <div ref={wrapperRef} style={{ height, width: "100%", borderRadius: "inherit" }}>
      {mapKey !== null && (
        <MapContainer
          key={mapKey}
          center={defaultCenter}
          zoom={12}
          className="isolate z-0"
          style={{ height: "100%", width: "100%", borderRadius: "inherit", zIndex: 0 }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <AutoCenter reclamos={reclamos} />
          {reclamos.map((r) => {
            const lat = Number(r.latitud);
            const lng = Number(r.longitud);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
            const config = getEstadoConfig(r.estado);
            return (
              <Marker
                key={r.id}
                position={[lat, lng]}
                icon={colorIcon(r.estado)}
                eventHandlers={{
                  click: () => onMarkerClick?.(r),
                }}
              >
                <Popup>
                  <div style={{ minWidth: 160 }}>
                    <p style={{ margin: "0 0 4px", fontWeight: 700, fontSize: 13 }}>{r.titulo}</p>
                    {r.categoriaNombre && (
                      <p style={{ margin: "0 0 4px", fontSize: 11, color: "#666" }}>{r.categoriaNombre}</p>
                    )}
                    {r.direccion && (
                      <p style={{ margin: "0 0 4px", fontSize: 11, color: "#666" }}>{r.direccion}</p>
                    )}
                    <span style={{
                      display: "inline-block", fontSize: 10, fontWeight: 700,
                      padding: "2px 8px", borderRadius: 20,
                      background: config.bg,
                      color: config.text,
                      border: `1px solid ${config.border}`,
                    }}>
                      {config.label}
                    </span>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      )}
    </div>
  );
}
