import {
  BadgeCheck, Bell, Building2, ClipboardList, Eye, FileDown, Filter, History, Landmark,
  MapPin, MapPinPlus, Megaphone, RotateCcw, Route, Users, Clock, ChartColumn,
} from 'lucide-react';
import { REAL_CATEGORIES } from '@/components/brand/icons';

export const NAV_LINKS = [
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#roles', label: 'Para quién' },
  { href: '#funcionalidades', label: 'Funcionalidades' },
  { href: '#instituciones', label: 'Instituciones' },
  { href: '#preguntas', label: 'Preguntas' },
];

export const HERO_HIGHLIGHTS = [
  { Icon: Eye, label: 'Reclamos públicos o privados' },
  { Icon: History, label: 'Historial de cada cambio' },
  { Icon: BadgeCheck, label: 'Instituciones verificadas' },
];

export const ROLES = [
  {
    id: 'ciudadanos',
    label: 'Ciudadanos',
    Icon: Users,
    title: 'Participá en lo que pasa en tu ciudad',
    desc: 'Reportá problemas de tu ciudad de residencia, seguí su evolución y mantenete al tanto de la información oficial.',
    items: [
      'Creá reclamos con título, descripción, categoría, ubicación y foto opcional.',
      'Elegí si tu reclamo es público o privado.',
      'Seguí cada cambio de estado y recibí notificaciones.',
      'Sumate con “A mí también me pasa” en reclamos públicos de tu ciudad.',
      'Explorá reclamos públicos, comunicados y el mapa de la ciudad.',
    ],
    cta: { href: '/register/citizen', label: 'Registrarme como ciudadano' },
  },
  {
    id: 'instituciones',
    label: 'Instituciones',
    Icon: Building2,
    title: 'Gestioná los reclamos de tus áreas',
    desc: 'Municipios y organismos verificados reciben los reclamos de sus categorías y mantienen informada a la comunidad.',
    items: [
      'Registro institucional con verificación por parte de la administración.',
      'Capacidades autorizadas: publicar comunicados, gestionar reclamos o ambas.',
      'Bandeja operativa con búsqueda, filtros, ordenamiento y alertas de demora.',
      'Actualizaciones de gestión y resolución con mensaje obligatorio.',
      'Informes por período con gráficos y exportación a PDF.',
    ],
    cta: { href: '/register/institution', label: 'Registrar mi institución' },
  },
];

export const FLOW_STEPS = [
  {
    Icon: MapPinPlus,
    title: 'Reportás el problema',
    desc: 'Cargás título, descripción, categoría y ubicación. Podés sumar una foto y elegir si el reclamo es público o privado.',
  },
  {
    Icon: Route,
    title: 'Llega a quien corresponde',
    desc: 'El sistema asigna el reclamo a la institución responsable según la ciudad y la categoría.',
  },
  {
    Icon: Bell,
    title: 'Seguís cada avance',
    desc: 'Pendiente, En revisión, En proceso: cada cambio queda en el historial y te llega una notificación.',
  },
  {
    Icon: RotateCcw,
    title: 'Resolución con respaldo',
    desc: 'La institución informa la resolución con un mensaje obligatorio. Si no se resolvió, podés reabrirlo dentro de los 15 días.',
  },
];

export const FEATURES = [
  { Icon: Eye, title: 'Visibilidad a tu elección', desc: 'Los públicos aparecen en el inicio, Explorar y el mapa. Los privados solo son visibles para vos, la institución responsable y la administración.' },
  { Icon: MapPin, title: 'Mapa de la ciudad', desc: 'Ubicá los reclamos públicos geográficamente. Los reclamos privados nunca se muestran en el mapa.' },
  { Icon: Users, title: '“A mí también me pasa”', desc: 'Los vecinos de la ciudad pueden adherirse a reclamos públicos para mostrar su impacto comunitario.' },
  { Icon: Megaphone, title: 'Comunicados oficiales', desc: 'Alertas e información publicada por instituciones verificadas, siempre con su emisor identificado.' },
  { Icon: Bell, title: 'Notificaciones', desc: 'Novedades sobre tus reclamos: cambios de estado, actualizaciones, resoluciones y reaperturas.' },
  { Icon: History, title: 'Trazabilidad completa', desc: 'Cada reclamo conserva un historial inmutable: qué ocurrió, cuándo y quién realizó la acción.' },
];

export const CATEGORY_GROUPS = [
  { title: 'Reclamos', items: REAL_CATEGORIES.filter((c) => c.type !== 'comunicado') },
  { title: 'Comunicados', items: REAL_CATEGORIES.filter((c) => c.type !== 'reclamo') },
];

export const INST_STEPS = [
  { Icon: Landmark, title: 'Registrás tu institución', desc: 'Datos del responsable, razón social, CUIT, tipo de entidad y localidad de sede.' },
  { Icon: BadgeCheck, title: 'La administración verifica', desc: 'Tu cuenta queda “Pendiente de verificación” hasta que se revisa la solicitud.' },
  { Icon: ClipboardList, title: 'Operás con lo autorizado', desc: 'Gestionás reclamos y publicás comunicados según las capacidades y categorías aprobadas.' },
];

export const INST_FEATURES = [
  { Icon: Filter, label: 'Bandeja con búsqueda por ID, título o dirección, filtros combinables y paginación' },
  { Icon: Clock, label: 'Identificación de reclamos demorados: 5 días o más en Pendiente' },
  { Icon: ChartColumn, label: 'Informes por período con indicadores, gráficos y ranking de impacto' },
  { Icon: FileDown, label: 'Exportación del informe a PDF con vista previa' },
];

export const FAQS = [
  {
    q: '¿Quién puede ver mi reclamo?',
    a: 'Depende de la visibilidad que elijas. Un reclamo público puede aparecer en el inicio, Explorar, búsquedas y el mapa. Uno privado solo es visible para vos, la institución responsable y la administración.',
  },
  {
    q: '¿Puedo editar o cancelar un reclamo?',
    a: 'Sí, mientras esté en estado Pendiente. Una vez que la institución lo pasa a En revisión, la gestión queda a su cargo y se registra en el historial.',
  },
  {
    q: '¿Qué pasa si el problema no se resolvió?',
    a: 'Si el reclamo fue resuelto o cancelado, podés reabrirlo dentro de los 15 días indicando el motivo. Se reutiliza el mismo reclamo, con todo su historial.',
  },
  {
    q: '¿Mi ciudad tiene que estar activa en ReportARG?',
    a: 'Podés crear tu cuenta igual con tu localidad real y explorar ciudades activas como visitante. Para crear reclamos, tu ciudad de residencia tiene que estar activa.',
  },
  {
    q: '¿Cómo se verifica una institución?',
    a: 'Toda institución nueva comienza como “Pendiente de verificación”. La administración revisa la solicitud y autoriza las capacidades y categorías correspondientes.',
  },
  {
    q: '¿Las instituciones pueden crear reclamos?',
    a: 'No. Los reclamos los crean los ciudadanos (y la administración cuando corresponde). Las instituciones los gestionan y publican comunicados oficiales para mantener informada a la comunidad.',
  },
];
