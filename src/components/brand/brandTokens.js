/**
 * Tokens de diseño y definiciones del sistema visual de ReportARG.
 */

export const BRAND_COLORS = [
  { step: '50', hex: '#F0F7FF', name: 'Brand 50', textDark: true, role: 'Superficie destacada / Hover suave' },
  { step: '100', hex: '#E0EFFF', name: 'Brand 100', textDark: true, role: 'Bordes activos / Badges' },
  { step: '200', hex: '#BDE0FF', name: 'Brand 200', textDark: true, role: 'Acentos claros / Iconos secundarios' },
  { step: '300', hex: '#85C8FF', name: 'Brand 300', textDark: true, role: 'Texto acento en modo oscuro' },
  { step: '400', hex: '#47A3FF', name: 'Brand 400', textDark: true, role: 'Anillo de foco / Acentos interactivos' },
  { step: '500', hex: '#1479FF', name: 'Brand 500', textDark: false, role: 'Links activos / Interacción' },
  { step: '600', hex: '#005CE6', name: 'Brand 600', textDark: false, isPrimary: true, role: 'Acción Principal (Botón Primario / Isotipo)' },
  { step: '700', hex: '#0046B3', name: 'Brand 700', textDark: false, role: 'Hover de Acción Principal' },
  { step: '800', hex: '#00358A', name: 'Brand 800', textDark: false, role: 'Encabezados y elementos de marca' },
  { step: '900', hex: '#002966', name: 'Brand 900', textDark: false, role: 'Superficie Azul Oscuro (Tarjetas de Marca)' },
  { step: '950', hex: '#162438', name: 'Brand 950', textDark: false, role: 'Fondo de la navegación lateral' }
];

export const TOKEN_ROLES = [
  { role: 'Fondo de aplicación (bg)', lightHex: '#F4F8FC', darkHex: '#0B1220', description: 'Fondo de pantalla detrás de las tarjetas.' },
  { role: 'Superficie (surface)', lightHex: '#FFFFFF', darkHex: '#111A2B', description: 'Tarjetas, tablas y modales.' },
  { role: 'Superficie hundida (surface-sunken)', lightHex: '#F8FAFC', darkHex: '#0E1626', description: 'Encabezados de tabla, bloques internos y hover suave.' },
  { role: 'Texto principal (fg)', lightHex: '#0F172A', darkHex: '#E6EDF7', description: 'Títulos y texto destacado.' },
  { role: 'Texto atenuado (fg-muted)', lightHex: '#475569', darkHex: '#94A3B8', description: 'Metadatos, fechas y ubicaciones.' },
  { role: 'Borde (border)', lightHex: '#E2E8F0', darkHex: '#24324A', description: 'Divisores y bordes de tarjetas.' },
  { role: 'Borde de campo (border-input)', lightHex: '#7B8BA1', darkHex: '#6B7C96', description: 'Bordes de inputs con contraste 3:1.' },
  { role: 'Acción Principal (primary)', lightHex: '#005CE6', darkHex: '#005CE6', description: 'Botones primarios y CTA.' },
  { role: 'Hover de acción (primary-hover)', lightHex: '#0046B3', darkHex: '#1479FF', description: 'Estado al pasar el cursor.' },
  { role: 'Texto de acción (primary-fg)', lightHex: '#005CE6', darkHex: '#85C8FF', description: 'Links y texto en color de marca.' },
  { role: 'Anillo de foco (focus-ring)', lightHex: '#005CE6', darkHex: '#47A3FF', description: 'Indicador de navegación por teclado.' }
];

export const SEMANTIC_COLORS = [
  { name: 'Success (éxito)', bg: 'var(--success-subtle)', border: 'var(--success-border)', text: 'var(--success)', hex: '#047857', description: 'Confirmaciones y acciones completadas.' },
  { name: 'Warning (alerta)', bg: 'var(--warning-subtle)', border: 'var(--warning-border)', text: 'var(--warning)', hex: '#B45309', description: 'Demoras y avisos que requieren atención.' },
  { name: 'Info (información)', bg: 'var(--info-subtle)', border: 'var(--info-border)', text: 'var(--info)', hex: '#0046B3', description: 'Mensajes informativos y comunicados oficiales.' },
  { name: 'Danger (error)', bg: 'var(--danger-subtle)', border: 'var(--danger-border)', text: 'var(--danger)', hex: '#B91C1C', description: 'Errores y acciones destructivas.' }
];

export const TYPOGRAPHY_SCALE = [
  { level: 'Display', className: 'text-display', size: '36px', weight: '800', use: 'Portada y encabezados de bienvenida' },
  { level: 'KPI', className: 'text-kpi', size: '28px', weight: '800', use: 'Cifras de indicadores' },
  { level: 'Title', className: 'text-title', size: '24px', weight: '700', use: 'Título de página' },
  { level: 'Heading', className: 'text-heading', size: '18px', weight: '700', use: 'Títulos de sección' },
  { level: 'Heading sm', className: 'text-heading-sm', size: '16px', weight: '600', use: 'Títulos de tarjeta' },
  { level: 'Body', className: 'text-body', size: '15px', weight: '400', use: 'Texto principal' },
  { level: 'Body sm', className: 'text-body-sm', size: '14px', weight: '400', use: 'Tablas y texto secundario' },
  { level: 'Label', className: 'text-label', size: '14px', weight: '600', use: 'Etiquetas de formulario y botones' },
  { level: 'Caption', className: 'text-caption', size: '13px', weight: '500', use: 'Metadatos, fechas y ayudas' },
  { level: 'Micro', className: 'text-micro', size: '12px', weight: '600', use: 'Badges y rótulos en mayúsculas (mínimo de la escala)' }
];

export const CTA_SPEC = {
  label: 'Reportar un problema',
  icon: 'MapPinPlus',
  bgHex: '#005CE6',
  hoverHex: '#0046B3',
  activeHex: '#00358A',
  radius: '12px (rounded-xl)',
  padding: '10px 18px',
  textSize: '13px font-bold',
  description: 'CTA Principal de la experiencia Ciudadano. Comunica ubicación + reporte en azul de marca refinado sin contenedor cuadrado encajonado.'
};

export const BUTTON_HIERARCHY = [
  { level: 'PRIMARY CTA', style: 'Solid Brand Blue (#005CE6)', text: 'Blanco font-bold', radius: '12px', use: 'Reportar un problema' },
  { level: 'PRIMARY', style: 'Solid Brand Blue (#005CE6)', text: 'Blanco font-semibold', radius: '12px', use: 'Publicar / Guardar' },
  { level: 'SECONDARY', style: 'Soft Neutral (#F1F5F9) + Border (#E2E8F0)', text: 'Slate-700 font-semibold', radius: '12px', use: 'Explorar / Mapa / Filtros' },
  { level: 'TERTIARY / GHOST', style: 'Transparente', text: 'Slate-600 hover:Slate-900', radius: '8px', use: 'Compartir / Cancelar en modales' },
  { level: 'ICON BUTTON', style: 'Transparente o Neutral-100', text: 'Slate-500 hover:Slate-800', radius: '12px', use: 'Geolocalización / Acciones compactas' },
  { level: 'DANGER', style: 'Soft Danger (#FEF2F2)', text: 'Danger-600 (#DC2626)', radius: '12px', use: 'Eliminar / Cancelar reporte' }
];

export const SURFACE_SPECS = [
  { name: 'App Background', bg: '#F4F8FC', border: 'Ninguno', shadow: 'Ninguna', description: 'Fondo principal de la aplicación.' },
  { name: 'Card Surface', bg: '#FFFFFF', border: '1px solid #E2E8F0', shadow: 'shadow-xs (0 1px 2px rgba(0,0,0,0.04))', description: 'Superficie de publicaciones y modales.' },
  { name: 'Comunicado Surface', bg: '#F0F7FF', border: '1px solid #BDE0FF', shadow: 'shadow-xs', description: 'Superficie destacada para comunicados oficiales.' },
  { name: 'Input Surface', bg: '#FFFFFF', border: '1px solid #7B8BA1', shadow: 'Ninguna', description: 'Entradas de texto con borde de contraste 3:1 y placeholder #64748B.' }
];

