# Guía de Skeletons y Estados de Carga — ReportARG Frontend

Este documento define el estándar oficial para estados de carga, transiciones de datos y manejo de errores en el frontend de ReportARG (`src/`).

---

## 1. Principios de UX y Rendimiento Percibido

1. **Prohibido texto plano y spinners de página completa:** No mostrar `"Cargando..."` ni spinners `<Loader2 />` centrados reemplazando tablas, tarjetas o pantallas enteras. `Loader2` queda reservado únicamente para botones en estado `loading` (`Button.jsx`) o acciones puntuales inline (ej. geolocalización o subida de archivo).
2. **Nunca ocultar el `AppShell`:** El sidebar, navbar y bottom nav deben renderizarse de inmediato; el estado de carga vive dentro del área de contenido.
3. **Skeleton solo en carga inicial (sin datos previos):**
   - Si todavía no hay datos en pantalla (`loading && items.length === 0` o `!data`), renderizar un **Skeleton compuesto** que replique la geometría real de la vista (`CLS = 0`).
4. **Preservar datos al filtrar, buscar o paginar:**
   - Si ya existen datos en pantalla y el usuario cambia un filtro, búsqueda, período o página, **no destruir la tabla o grilla con un skeleton**. Envolver el contenido con `<FetchingContainer isFetching={loading}>` para mantener los datos previos visibles con una transición sutil y barra superior de progreso.
5. **Diferenciar error de estado vacío:**
   - Nunca silenciar errores con `.catch(() => {})` dejando la pantalla como si estuviera vacía. Mostrar `<ErrorStateBanner message={error} onRetry={...} />`.

---

## 2. Catálogo de Componentes (`@/components/ui`)

### Primitivos (`src/components/ui/Skeleton.jsx`)
- **`<Skeleton />`**: Bloque base con `animate-pulse motion-reduce:animate-none`.
  - `variant`: `"text"` | `"circular"` | `"rectangular"` | `"rounded"` (default).
  - `className`, `width`, `height`: permiten ajustar el tamaño exacto del elemento real.
- **`<FetchingBar active={boolean} />`**: Barra de progreso sutil de `2px` para actualizaciones en segundo plano.
- **`<FetchingContainer isFetching={boolean}>`**: Envuelve tablas, grillas o informes ya cargados; aplica `opacity-60 pointer-events-none` y muestra `<FetchingBar />` arriba mientras se revalida.

### Skeletons Compuestos (`src/components/ui/SkeletonPresets.jsx`)
| Componente | Cuándo usarlo | Props principales |
| :--- | :--- | :--- |
| `KpiGridSkeleton` | Grillas de métricas / stats | `count`, `columnsClass` |
| `TableSkeleton` | Tablas admin e institucionales | `columns`, `rows`, `hasMobileCards` |
| `ReclamoCardSkeleton` | Listas de reclamos ciudadanos | `count`, `className` |
| `FeedCardSkeleton` | Feed de Explorar | `count`, `withMedia`, `className` |
| `ComunicadoGridSkeleton` | Grilla de comunicados (`.inst-comunicados-list`) | `count` |
| `ReclamoDetailSkeleton` | Detalle de reclamo (`/ciudadano/reclamos/[id]` e `/institucion/reclamos/[id]`) | — |
| `NotificationListSkeleton` | Listado de notificaciones | `count` |
| `ChartCardSkeleton` | Tarjetas de gráficos (Dashboard / Informes) | `heightClass` |
| `FormCardSkeleton` | Formularios de perfil o edición | `fields` |
| `ErrorStateBanner` | Errores recuperables de API | `title`, `message`, `onRetry` |

---

## 3. Cómo adaptar un Skeleton a una pantalla nueva

1. **Elegí la cardinalidad adecuada:**
   - **Cantidad fija conocida** (ej. 4 KPIs, 2 destacados, 2 gráficos): el `count` del skeleton debe coincidir **1:1**.
   - **Cantidad variable desconocida** (tablas, feeds, grillas): usá un número representativo que cubra el primer pantallazo (*above-the-fold*), típicamente **2–3 cards** en grillas o **5–6 filas** en tablas (no renderizar 20 filas aunque el `limite` de API sea 20).
2. **Respetá el mismo layout y breakpoints:**
   - Si la vista real usa `grid-cols-1 md:grid-cols-2` o `.inst-comunicados-list`, el skeleton debe usar exactamente esas mismas clases.
   - En tablas que en mobile pasan a cards, dejá `hasMobileCards={true}` en `TableSkeleton`.
3. **Evitá el doble skeleton en Next.js App Router (`loading.js`):**
   - Si una subruta tiene una estructura distinta al `loading.js` de su carpeta padre (por ejemplo `/institucion/informes` frente a `/institucion/loading.js`), creá un `loading.js` propio en esa subruta con el mismo skeleton que usa su `page.js`, y usá ese mismo skeleton como `fallback` de `<Suspense>` si la página lee `useSearchParams()`.
4. **Creá un preset nuevo si la geometría cambia:**
   - Si diseñás una vista nueva con una tarjeta distinta a las existentes, agregá su preset en `src/components/ui/SkeletonPresets.jsx` y exportalo en `src/components/ui/index.js` en lugar de escribir `animate-pulse` inline en la página.

---

## 4. Ejemplo estándar de integración

```jsx
import {
  TableSkeleton,
  FetchingContainer,
  ErrorStateBanner,
} from "@/components/ui";

if (loading && items.length === 0) {
  return <TableSkeleton columns={5} rows={6} />;
}

if (error) {
  return <ErrorStateBanner message={error} onRetry={recargar} />;
}

if (items.length === 0) {
  return <EmptyState ... />;
}

return (
  <FetchingContainer isFetching={loading}>
    <MiTabla items={items} />
  </FetchingContainer>
);
```
