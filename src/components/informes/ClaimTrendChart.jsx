"use client";

import { TOOLTIP_PROPS } from "./chartTheme";
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function ClaimTrendChart({ data }) {
  if (!data.length) return <p className="mb-0 mt-5 text-sm text-fg-secondary">No hay reclamos recibidos en este período.</p>;
  return (
    <div className="mt-5 h-64" role="img" aria-label="Evolución diaria de reclamos recibidos">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 16, right: 12, left: -20, bottom: 0 }}>
          <defs><linearGradient id="receivedClaims" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.25} /><stop offset="100%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid strokeDasharray="4 8" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="etiqueta" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} minTickGap={28} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--fg-muted)" }} />
          <Tooltip {...TOOLTIP_PROPS} labelFormatter={(_, payload) => payload?.[0]?.payload?.fecha || ""} formatter={(value) => [`${value} reclamo${Number(value) === 1 ? "" : "s"}`, "Recibidos"]} cursor={{ stroke: "var(--primary)", strokeDasharray: "4 4" }} />
          <Area type="monotone" dataKey="recibidos" stroke="none" fill="url(#receivedClaims)" />
          <Line type="monotone" dataKey="recibidos" stroke="var(--primary)" strokeWidth={3} dot={{ r: 3, fill: "var(--primary)", stroke: "#fff", strokeWidth: 2 }} activeDot={{ r: 5 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
