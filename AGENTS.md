# Instrucciones para agentes — ReportARG Frontend

Este archivo se aplica a todo el repositorio. Antes de trabajar, leé la solicitud, inspeccioná los archivos afectados y comprobá el estado de la rama. No supongas que el README refleja todas las rutas actuales: el código es la referencia para la implementación vigente.

## Principios fundamentales de desarrollo para agentes

1. **Consulta obligatoria ante decisiones:** Si se presenta una bifurcación técnica, de diseño o de comportamiento en la implementación, **preguntar siempre al usuario** presentando opciones claras con sus pros y contras para que elija. **NUNCA asumir, adivinar ni elegir por cuenta propia**.
2. **Economía de código y síntesis:** Los cambios deben ser los mínimos y necesarios. Si un componente o archivo de 200 líneas puede reescribirse de forma limpia, declarativa y legible en 50 líneas, debe reescribirse y sintetizarse. Código conciso es más fácil de mantener y tiene menor superficie de errores.
3. **Alcance estricto (no hacer de más):** Cada línea que cambia debe relacionarse directamente con lo solicitado por el usuario. No hacer refactorizaciones ajenas, ni cambios cosméticos innecesarios en archivos fuera del alcance.
4. **Desarrollo responsive mandatorio:** Todo desarrollo visual debe ser 100% responsive. Comprobar rigurosamente en mobile, tablet y desktop. Ningún componente, tabla, tarjeta o modal debe desbordar horizontalmente ni recortar botones o acciones en pantallas pequeñas.
5. **Modularidad y componentes cohesivos:** Queda prohibido construir componentes monolíticos gigantes (>200-300 líneas). Extraer subcomponentes especializados (`Table`, `FilterBar`, `StatsCards`, `Modals`) y hooks cuando corresponda, respetando la estructura del catálogo y la separación de responsabilidades.
6. **Verificación y no regresión:** Comprobar siempre que los cambios pasen los linters (`npm run lint`), las pruebas (`npm test`) y no generen advertencias ni regresiones en la interfaz.

## Contexto y fuentes

ReportARG es una plataforma de participación ciudadana con experiencias separadas para ciudadanos, instituciones y administración. El frontend usa Next.js App Router, React, JavaScript/JSX y Tailwind CSS.

- Las rutas están en `src/app/`. Las experiencias actuales se organizan principalmente en `/ciudadano`, `/institucion` y `/admin`.
- Los componentes compartidos están en `src/components/`; las composiciones de navegación están en `src/components/layout/`.
- Las llamadas a la API usan `src/services/apiClient.js`, que agrega `/api` a `NEXT_PUBLIC_API_URL` e incorpora el token de sesión en el cliente.
- La autenticación usa NextAuth. Revisá `src/app/api/auth/[...nextauth]/route.js` y `src/middleware.js` antes de cambiar acceso o redirecciones.
- Los tokens del design system están en `src/styles/tokens.css` (ver la sección "Design system"). La identidad visual (logo e iconos propios) está en `src/components/brand/` y el catálogo en la página interna `/identidad-visual`. Los iconos de categorías se resuelven con un fallback para códigos desconocidos.
- Las decisiones de dominio y base de datos se documentan en el repositorio backend, especialmente `docs/arquitectura_y_reglas.md` y `docs/sprint4_reclamos.md`. Contrastá esas decisiones con los endpoints implementados antes de usar un dato.
 
## Reglas territoriales e institucionales

Antes de modificar registro, autenticación, ciudades, instituciones, permisos, reclamos, comunicados o navegación territorial, **se debe leer `docs/arquitectura_y_reglas.md` del repositorio backend**.

Reglas breves:
- No asumir que residencia, `usuarios.id_ciudad` y ciudad seleccionada son lo mismo.
- Ciudad seleccionada no concede permisos.
- No asumir que institución verificada posee todas las capacidades.
- No asumir que una capacidad concede categorías.
- No implementar autorización únicamente en frontend.
- No hardcodear Viale, `id_ciudad = 1`, Municipalidad de Viale, ni IDs de categorías/instituciones.
- Las reglas de permisos y territorialidad deben validarse en backend.

## Cómo trabajar

1. Partí de la rama indicada en la tarea. Si no se especifica una, verificá primero la rama y los cambios locales; no sobrescribas trabajo ajeno ni hagas merge por tu cuenta.
2. Identificá si el componente es compartido entre roles. Si el cambio corresponde a un solo rol, evitá alterar las otras experiencias. Mantené la separación por rol.
3. Seguí las convenciones del área que editás. **Reutilizá obligatoriamente los componentes UI de `@/components/ui/`** (en especial `Select`, `Button`, `ConfirmModal`, `Input`, `Badge`, `EmptyState`). Queda estrictamente prohibido usar controles nativos desalineados (como `<select>` HTML o `<button>` planos) o maquetar modales inline ad-hoc. Evitá la duplicación de código y **no crees componentes gigantes llenos de flags** para manejar distintos roles. Extraé las lógicas condicionales excesivas. Reutilizá `apiClient` para toda comunicación con el backend.
4. Usá endpoints y campos confirmados en el backend. No inventes respuestas, cifras ni permisos. Los ejemplos de la página de catálogo deben quedar señalados como muestras.
5. Mantené separados los reclamos ciudadanos y los comunicados institucionales. No presentes acciones o estados de uno como si pertenecieran al otro.
6. Para reclamos, respetá los estados actuales (`Pendiente`, `En revisión`, `En proceso`, `Resuelto`, `Cancelado`) y el control de visibilidad público/privado. Revisá `src/utils/reclamoStatus.js` y el backend antes de modificar transiciones o textos de negocio.
7. No tomes IDs de usuario o ciudad enviados desde el navegador como autoridad para operaciones protegidas. El backend debe derivarlos de la autenticación.
8. Las categorías son datos administrables. Resolvé su icono por código estable cuando esté disponible y usá el icono general para códigos nuevos o desconocidos; no dependas exclusivamente del nombre visible.
9. Conservá los tokens visuales y el contraste. Usá los iconos propios para elementos distintivos de ReportARG y Lucide para acciones universales. No introduzcas emojis como iconografía de la interfaz.
10. Cuidá estados de carga, error y vacío, navegación por teclado, nombres accesibles y presentación mobile. No ocultes un error de API mostrándolo como una lista vacía.
11. **Layout y Consistencia:** Confiá en el componente `AppShell` o los layouts principales para los márgenes y restricciones de ancho (`max-w`). Evitá aplicar anchos fijos o restricciones locales en las vistas internas para asegurar que la app escale de forma consistente.
12. **Optimistic UI:** Para interacciones rápidas (ej. botones de acciones rápidas o toggles como "A mí también me pasa"), implementá "Optimistic UI" (actualizar el estado visual inmediatamente y revertirlo si la llamada a la API falla) para dar una sensación de mayor velocidad.

## Verificación

Ejecutá las comprobaciones pertinentes al cambio:

```bash
npm run lint
npm test -- --runInBand
npm run build
```

Si una comprobación falla por un problema previo o por falta de configuración externa, distinguí ese fallo de los cambios realizados. Al entregar, resumí archivos modificados, decisiones, pruebas ejecutadas y dependencias pendientes del backend. No afirmes que una funcionalidad está integrada si solo preparaste su interfaz.

## Idioma y comunicación

- Escribí siempre en español los comentarios de código, mensajes de commit, descripciones de PR, respuestas, documentación y cualquier otra redacción.
- Conservá en inglés los nombres técnicos, APIs, comandos, archivos e identificadores cuando lo requiera la tecnología o sea la convención existente del proyecto. No renombres elementos solo para traducirlos.
- Explicá las decisiones relevantes y las limitaciones con lenguaje claro. Distinguí lo implementado, lo verificado y lo pendiente.
- **Prohibición estricta en la interfaz de usuario:** **NUNCA** menciones identificadores de tickets (ej. `ADMIN-01`, `CITY-01`, `CITY04–CITY05`, `HU-xx`), sprints ni etapas internas de desarrollo en textos visibles de la UI, descripciones de pantallas, estados vacíos, modales o alertas. Si hace falta explicar una regla o comportamiento al usuario, explicá únicamente el concepto funcional en lenguaje natural de producto.

## Documentación

- Revisá si los cambios requieren actualizar el `README.md` y hacelo cuando cambien la instalación, configuración, comandos, rutas principales o funcionamiento descrito.
- Actualizá `docs/arquitectura_y_reglas.md` del backend cuando cambien decisiones de arquitectura, reglas generales, permisos o contratos entre frontend y backend.
- Actualizá `docs/sprint4_reclamos.md` cuando el cambio afecte reglas o comportamientos del módulo de reclamos.
- Evitá duplicar explicaciones en varios documentos: mantené una fuente principal y enlazala desde los demás.
- Si la documentación contradice el código, identificá la diferencia y resolvela según la tarea y las decisiones confirmadas. No cambies una regla de negocio solo para hacerla coincidir con una implementación.
- No describas como implementada una funcionalidad que todavía sea una propuesta.

## Calidad y mantenimiento

- Reutilizá componentes, servicios, constantes y utilidades existentes antes de crear otros equivalentes.
- Separá responsabilidades y extraé código compartido cuando exista repetición real. Evitá abstracciones innecesarias.
- Conservá las convenciones del proyecto y evitá cambios masivos de formato o nombres ajenos a la tarea.
- Agregá dependencias únicamente cuando aporten una solución necesaria y no exista una alternativa adecuada en el proyecto.
- Revisá el diff final: eliminá imports sin uso, código temporal, logs de depuración y archivos generados que no deban versionarse.
- No incluyas secretos, credenciales ni contenido de archivos `.env` en commits, documentación o respuestas.
- Antes de entregar, comprobá que los cambios no rompan otros roles, consumidores de la API o flujos relacionados.

## Diseño responsive y accesibilidad

- Toda pantalla o componente visual nuevo o modificado debe tener diseño responsive.
- Verificá mobile, tablet y escritorio, incluyendo pantallas angostas, textos largos y contenido variable. Evitá desbordamientos horizontales.
- Comprobá formularios, navegación, tarjetas, tablas y modales. Las acciones deben seguir siendo accesibles y utilizables en cada tamaño.
- Usá elementos semánticos, etiquetas de formulario, nombres accesibles para botones con iconos y foco visible. No dependas exclusivamente del color o del hover para comunicar información.
- Respetá los temas claro y oscuro cuando el componente participe de ambos.
- Diferenciá carga, error y ausencia de resultados. Una petición fallida no debe mostrarse como “no hay datos”.
- No permitas envíos duplicados mientras una operación esté en curso y conservá los datos del formulario cuando una solicitud falle.

## Design system (tokens, tema y estilos)

El sistema visual se define en `src/styles/tokens.css` y es la única fuente de colores, tipografía, radios, sombras y capas. Las vistas usan **clases de Tailwind sobre tokens semánticos**; nunca valores sueltos. El catálogo visual vive en `/identidad-visual` y la documentación pública en el repositorio `report-arg/reportarg-design-system`.

### Reglas obligatorias

- **Colores solo por token semántico.** Prohibido usar la paleta cruda de Tailwind (`text-rose-600`, `bg-emerald-50`, `border-slate-200`, `text-blue-500`…), hex (`#2D3A8C`) o `style={{ color }}` en vistas. Si no existe el token que necesitás, consultá antes de inventar uno.
- **No escribas pares `dark:`** para colores: cada token ya tiene su valor claro y oscuro. `dark:` solo se admite para casos excepcionales que no dependan de color.
- **Tamaño mínimo de texto: 12px.** Prohibido `text-[8px]` a `text-[11px]`. Usá la escala tipográfica.
- **Sin estilos en línea ni CSS nuevo por pantalla.** No agregues reglas a `home.css`, `brand.css` ni crees hojas por vista; son estilos heredados en retirada.
- **Combiná clases con `cn()`** (`src/utils/cn.js`), que conoce la escala tipográfica, las sombras, los radios y las capas propias y resuelve conflictos.

### Tokens de color

| Uso | Clases |
|---|---|
| Fondo de la app | `bg-bg` |
| Superficies | `bg-surface` (tarjetas), `bg-surface-sunken` (zonas hundidas, inputs deshabilitados), `bg-surface-raised` (menús, modales), `bg-surface-hover`, `bg-surface-selected`, `bg-surface-official` (comunicados) |
| Texto | `text-fg` (principal), `text-fg-secondary`, `text-fg-muted`, `text-fg-disabled`, `text-on-primary` (sobre botón primario) |
| Bordes | `border-border` (general), `border-border-strong`, `border-border-input` (controles, contraste 3:1), `divide-divider` |
| Marca / acción | `bg-primary`, `hover:bg-primary-hover`, `bg-primary-subtle`, `text-primary-fg` (texto y links en color de marca), `ring-focus-ring` |
| Estados semánticos | `success`, `warning`, `danger`, `info`, cada uno con `-subtle` (fondo suave) y `-border`; `success` y `danger` también con `-solid` (fondo sólido con texto blanco). Ej.: `bg-danger-subtle text-danger border-danger-border` |
| Navegación | `bg-nav-bg`, `text-nav-fg`, `text-nav-fg-muted`, `bg-nav-hover`, `text-nav-active-fg`, `bg-topbar-bg`, `border-topbar-border` |
| Overlay | `bg-overlay` |

- **Estados de reclamo:** nunca elijas colores a mano. Usá `getEstadoConfig()` y `CLAIM_STATUSES` de `src/utils/reclamoStatus.js` (o `ReclamoStatusBadge`), que leen `--estado-*`.
- **Gráficos (recharts):** para tooltips usá `TOOLTIP_PROPS` de `src/components/informes/chartTheme.js`; para ejes y grillas, `var(--fg-muted)` y `var(--border)`.

### Tipografía

Usá la escala con nombre en lugar de `text-sm font-bold` sueltos: cada clase ya define tamaño, interlineado y peso.

| Clase | Tamaño | Uso |
|---|---|---|
| `text-display` | 36px | Títulos de portada |
| `text-kpi` | 28px | Cifras de indicadores |
| `text-title` | 24px | Título de página |
| `text-heading` / `text-heading-sm` | 18 / 16px | Títulos de sección y de tarjeta |
| `text-body` / `text-body-sm` | 15 / 14px | Texto corrido |
| `text-label` | 14px | Etiquetas de formularios y botones |
| `text-caption` | 13px | Ayudas, metadatos |
| `text-micro` / `text-xs` | 12px | Rótulos y contadores (mínimo permitido) |

### Forma, elevación y capas

- **Radios:** `rounded-control` (12px, inputs y botones), `rounded-card` (16px, tarjetas), `rounded-panel` (20px, modales y paneles), `rounded-full` (avatares, pills).
- **Sombras:** `shadow-card`, `shadow-raised` (menús), `shadow-floating` (modales, toasts). No uses `shadow-xl` ni sombras arbitrarias.
- **Capas:** `z-sticky`, `z-sidebar`, `z-dropdown`, `z-overlay`, `z-modal`, `z-toast`. No uses `z-50` ni valores arbitrarios nuevos.
- **Animaciones de entrada:** `animate-in fade-in`, `zoom-in-95`, `slide-in-from-*`. Respetan `prefers-reduced-motion`.
- **Controles:** alto mínimo de 40px (`Button` `md`, `Input`, `Select`); objetivos táctiles de al menos 40px en mobile.

### Tema claro y oscuro

- El tema lo maneja `next-themes` con la clase `.dark` en `<html>`. La app arranca en **claro**; el usuario cambia con el botón sol/luna (`ThemeToggle`) de la barra superior y la elección se guarda en el navegador.
- Todo componente nuevo debe verse bien en ambos temas **solo usando tokens**. Comprobalo alternando el botón.
- La landing y las pantallas de acceso (`src/app/(auth)/`) tienen paneles con colores propios y se fuerzan a claro con la clase `theme-light`. Usala solo para pantallas públicas que no estén migradas a tokens.

### Layout

- Las vistas de los tres roles se montan dentro de `AppShell` (`src/components/layout/`), que ya aplica `max-w-[var(--container-max)]`, márgenes, barra lateral (`AppSidebar`), barra superior (`AppNavbar`) y navegación inferior en mobile (`AppBottomNav`). No repitas contenedores, anchos máximos ni paddings de página en las vistas.
- **Excepción única para formularios de alta/edición:** Usá `FormPageLayout` (`src/components/layout/FormPageLayout.jsx`), que centra el encabezado, el botón de regreso y la tarjeta del formulario a `max-w-3xl` (768px) para mantener una lectura cómoda y consistente en toda la app.
- Para cerrar sesión usá `cerrarSesion()` de `src/utils/cerrarSesion.js`.

## Componentes UI Reutilizables (`src/components/ui/`)

Toda la interfaz debe mantener consistencia visual, accesible y responsive. **Es mandatorio usar los componentes del catálogo base (`src/components/ui/`) y está terminantemente prohibido usar controles HTML nativos sin estilizar o armar modales inline ad-hoc**:

- **Dropdowns y selectores:** **Prohibido el uso de `<select>` nativo.** Usar siempre `Select` (`src/components/ui/Select.jsx`) para asegurar consistencia visual, tema dark/light, accesibilidad por teclado y estética de la aplicación.
- **Botones y acciones:** **Prohibido usar `<button>` plano con clases sueltas.** Usar siempre `Button` (`src/components/ui/Button.jsx`) respetando las variantes del sistema (`primary`, `secondary`, `outline`, `ghost`, `danger`, `success`) y sus estados de `loading`.
- **Modales y confirmaciones:** **Prohibido crear modales inline con `fixed inset-0` y divs manuales.** Usar siempre `ConfirmModal` (`src/components/ui/ConfirmModal.jsx`) para confirmaciones de acciones críticas y `Modal` (`src/components/ui/Modal.jsx`) para modales de contenido.
- **Formularios:** Usar `Input` y `Textarea` para campos estandarizados con accesibilidad (`aria-invalid`) y textos de ayuda integrados.

1. **`Button` (`src/components/ui/Button.jsx`)**:
   - **Uso prioritario** para acciones interactivas y botones de navegación.
   - Respeta `BUTTON_HIERARCHY`:
     - `variant`: `'primary'`, `'secondary'`, `'outline'`, `'ghost'`, `'danger'`, `'danger-soft'`, `'success'`, `'success-soft'`.
     - `size`: `'sm'`, `'md'`, `'lg'`, `'icon'`.
     - `loading`: boolean (muestra spinner animado y deshabilita clics duplicados).
     - `href`: si se especifica, renderiza un `Link` de Next.js con los mismos estilos de botón.
     - `leftIcon` y `rightIcon`.

2. **`Input` (`src/components/ui/Input.jsx`)** y **`Textarea` (`src/components/ui/Textarea.jsx`)**:
   - Campos de formulario con labels accesibles, iconografía izquierda/derecha, estados de error (`aria-invalid`) y textos de ayuda.
   - `Textarea` incluye opción de `showCount` y `maxLength`.

3. **`ConfirmModal` (`src/components/ui/ConfirmModal.jsx`)**:
   - **Uso obligatorio** para diálogos de confirmación o acciones críticas (cambios de estado, bajas/eliminaciones, cancelaciones, resoluciones institucionales y formularios modales de confirmación).
   - **NO crear modales inline** con `fixed inset-0` y divs ad-hoc.
   - **Props clave**:
     - `isOpen`: boolean
     - `onClose`: () => void (se deshabilita automáticamente mientras `loading` está activo)
     - `onConfirm`: (e) => void | Promise<void>
     - `title`: string
     - `description`: string | ReactNode
     - `variant`: `'primary'` | `'danger'` | `'success'` | `'warning'` (configura la paleta del botón de confirmación e ícono del encabezado)
     - `confirmText`: string (default `"Confirmar"`)
     - `cancelText`: string (default `"Cancelar"`)
     - `loading`: boolean (muestra spinner `<Loader2 className="animate-spin" />` y deshabilita botones)
     - `loadingText`: string opcional
     - `confirmDisabled`: boolean (para validación de formulario/campos vacíos)
     - `children`: ReactNode opcional (para textareas, campos de texto o alertas)
   - **Accesibilidad y UX**: Cierre con tecla Escape, bloqueo de scroll en el fondo, cierre por click en backdrop y atributos WAI-ARIA (`role="dialog"`, `aria-modal="true"`).

4. **`Modal` (`src/components/ui/Modal.jsx`)**:
   - Componente contenedor base para diálogos modales generales con soporte de portal a `document.body`, responsive `maxWidth` (`sm`, `md`, `lg`, `xl`, `2xl`, `4xl`), prop `tone` (`primary`, `success`, `warning`, `danger`, `neutral`) para el ícono del encabezado, y prop `footer` / componente `ModalFooter` para estandarizar la barra inferior de botones (`variant="ghost"` para Cancelar/Cerrar).

5. **`Badge` (`src/components/ui/Badge.jsx`)** y **`StatusBadge` (`src/components/ui/StatusBadge.jsx`)**:
   - Componentes base universales para etiquetas, roles, categorías y estados (con indicador dot).
   - Variantes semánticas: `'default'`, `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'info'`, `'outline'`.
   - Tamaños: `'sm'`, `'md'`, `'lg'`.
   - Los componentes de dominio `ReclamoStatusBadge` y `ReclamoVisibilityBadge` implementan este estándar para los reclamos.

6. **`ImageViewer` (`src/components/ui/ImageViewer.jsx`)**:
   - Visor lightbox modal para evidencias fotográficas y adjuntos sin recorte de imagen, con zoom natural y control por teclado.

7. **`Select` (`src/components/ui/Select.jsx`)**:
   - Selector desplegable accesible que sustituye los selectores rígidos nativos por menús flotantes estilizados con bordes redondeados (`rounded-control`), soporte para tema claro/oscuro, ícono indicador `ChevronDown` animado, navegación completa por teclado (Escape, Flechas, Enter, Espacio) y cierre por click exterior.

8. **`Skeleton`, `FetchingContainer` y `ErrorStateBanner` (`src/components/ui/Skeleton.jsx` y `src/components/ui/SkeletonPresets.jsx`)**:
   - **Prohibido** usar textos planos (`"Cargando..."`), `animate-pulse` ad-hoc o spinners `Loader2` reemplazando tablas, cards o pantallas completas.
   - Usá `Skeleton` o los presets de `SkeletonPresets` en la carga inicial (`loading && items.length === 0`), `<FetchingContainer isFetching={loading}>` al filtrar/paginar sin destruir los datos previos, y `<ErrorStateBanner />` para errores recuperables.
   - Consultá la guía completa de patrones, cardinalidades y `loading.js` por ruta en [docs/skeletons_y_estados_de_carga.md](docs/skeletons_y_estados_de_carga.md).

9. **`Card` y `PageSection`**:
   - `Card`: contenedor base de tarjetas (`title`, `description`, `action`, `padding` `'none' | 'sm' | 'md'`, `official` para comunicados, `interactive` para tarjetas clicables). No armes tarjetas con `div` + `rounded-2xl border shadow`.
   - `PageSection`: encabezado de sección con `title`, `description`, `eyebrow` y `actions` (pasan abajo en mobile).

10. **`KpiCard`**:
    - Tarjeta de indicador (`label`, `value`, `helper`, `icon`, `tone` `'primary' | 'success' | 'warning' | 'danger' | 'neutral'`, `loading`).
    - Si filtra, pasá `onSelect` y `selected`: se renderiza como botón con `aria-pressed`. Con `href`, como enlace. **Prohibido `<div onClick>`** para tarjetas clicables.

11. **`Alert`**:
    - Mensajes en línea de éxito, error, advertencia o información (`tone`, `title`, `action`). Ya define `role="alert"` o `role="status"`. Reemplaza las cajas de mensaje armadas a mano.

12. **`Tabs`**:
    - Pestañas accesibles (`idBase`, `tabs` con `value`, `label` y `count` opcional, `value`, `onChange`, `label`), con navegación por flechas. Envolvé cada panel con `getTabPanelProps(idBase, value)`. No simules pestañas con botones.

13. **`FilterBar`**:
    - Contenedor de filtros con nombre accesible, acciones extra y botón "Limpiar filtros" (`onClear`).

14. **`DataTable`**:
    - Tabla con `columns`, `rows`, `caption` accesible y estados de carga, error (`error` + `onRetry`) y vacío integrados. Para mobile pasá `renderMobileCard` y evitá el desborde horizontal. Preferila para tablas nuevas.

15. **`Avatar`**:
    - Foto o iniciales (`name`, `src`, `size` `'sm' | 'md' | 'lg'`, o un tamaño por `className`). Si la imagen falla, muestra las iniciales.

16. **`Drawer`**:
    - Panel lateral (`isOpen`, `onClose`, `title`, `side`) con cierre por Escape y por fondo. Usalo para filtros o detalles en mobile en lugar de paneles `fixed` propios.

17. **`ThemeToggle` y `Toaster`**:
    - `ThemeToggle`: botón sol/luna; ya está en `AppNavbar`, no lo dupliques.
    - `Toaster`: ya está montado en `src/app/layout.js` y sigue el tema. Para avisos usá `toast` de `sonner`.

18. **Selectores y utilidades especializadas de UI**:
    - `Combobox`, `CategoriaDropdown`, `StatusDropdown`, `SortDropdown`: selectores accesibles específicos de dominio exportados en `@/components/ui`.
    - `HelpTooltip`, `StepIndicator`, `RichTextEditor` y `RichTextContent`: ayudas contextuales, pasos de formularios y edición/renderizado de texto enriquecido para comunicados.

## Convención oficial de nomenclatura

Para garantizar coherencia y evitar fragmentación idiomática en todo ReportARG, se establece la siguiente convención obligatoria:

1. **Conceptos de negocio en español obligatorio:**
   - Todas las entidades y conceptos del dominio deben nombrarse en español: `Reclamo`, `Institucion`, `Ciudadano`, `Usuario`, `Categoria`, `Comunicado`, `Solicitud`, `Ciudad`, `Notificacion`, `Comentario`.
   - **Prohibición estricta:** No introduzcas variantes nuevas en inglés como `Claim`, `Institution`, `Citizen` o `Category` cuando te refieras a conceptos o entidades del dominio de ReportARG.
2. **Patrones técnicos en inglés permitidos:**
   - Se conservan en inglés los términos técnicos habituales de la industria, frameworks y librerías: `Modal`, `Table`, `Card`, `Form`, `FilterBar`, `Dashboard`, `Layout`, `Shell`, `Provider`, `Auth`, `Dropdown`, `Badge`, `Avatar`, `Step`, `StatsCards`.
3. **Estructura y nomenclatura de componentes React:**
   - Patrón: `[Entidad][Modificador][PatronTecnico]` en **PascalCase**.
   - Ejemplos canónicos del proyecto:
     - `ReclamoTable`, `ReclamoDetailModal`, `ReclamoFilterBar`, `ReclamoTimeline`, `ReclamoProgress`, `ReclamoStatsCards`, `ReclamoReassignModal`, `ReclamoFeedCard`.
     - `InstitucionTable`, `InstitucionDetailModal`, `InstitucionApproveModal`, `InstitucionRejectModal`, `InstitucionAvatar`, `InstitucionFilterBar`, `InstitucionStatsCards`, `InstitucionReclamoCard`, `InstitucionRegister`.
     - `UsuarioTable`, `UsuarioForm`, `UsuarioFilterBar`, `UsuarioAvatar`, `UsuarioPhotoUpload`, `UsuarioStatusModal`.
     - `CategoriaPanel`, `CategoriaFilterBar`, `CategoriaModals`, `CategoriaStatsCards`, `CategoriaDropdown`.
     - `ComunicadoFeedCard`.
     - `CiudadMapaView`.
     - `DashboardReclamosRecientes`, `DashboardCategoriaDistribucion`.
4. **Funciones, variables y hooks:**
   - Nomenclatura en **camelCase**.
   - Sin tildes ni caracteres especiales en nombres de archivos o identificadores.
   - Ejemplos: `useInstituciones`, `useCategorias`, `useDebounce`, `reclamoStatus`.
5. **Carpetas internas y de dominio:**
   - Carpetas de dominio en español: `src/components/admin/instituciones/`, `src/components/admin/usuarios/`, `src/components/admin/categorias/`, `src/components/admin/reclamos/`, `src/components/reclamos/`.
   - Carpetas técnicas o genéricas en inglés: `layout/`, `dashboard/`, `services/`, `hooks/`, `ui/`.
6. **Rutas públicas del App Router (`src/app/`):**
   - **Prohibición:** NO alterar los nombres de carpetas en `src/app/` que determinen URLs públicas del navegador (`/admin/users`, `/admin/institutions`, `/admin/categories`, `/register/citizen`, `/register/institution`). Las URLs públicas deben conservarse intactas para mantener compatibilidad y enlaces externos.
7. **Contratos externos y persistencia:**
   - **Prohibición:** No modificar contratos externos, endpoints REST (`/api/admin/usuarios`, `/api/instituciones`, etc.), métodos HTTP, parámetros de query o body, estructuras de respuesta JSON, columnas o tablas SQL, roles canónicos ni `ROLE_ALIASES` únicamente por motivos de nomenclatura interna.
   - No eliminar aliases de compatibilidad (`usuario`, `citizen`, `institution`) ni migrar valores en base de datos sin una tarea de migración expresamente aprobada.
8. **Mantenimiento y refactorizaciones:**
   - **Obligación:** Reutilizá componentes y utilidades existentes antes de crear nuevos.
   - **Obligación:** Al renombrar un archivo o componente, actualizá inmediatamente todos sus imports, exports, tests unitarios y referencias en documentación. No dejes archivos puente, duplicados ni código muerto.
