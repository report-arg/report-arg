# ReportARG Frontend

**Proyecto Final - Práctica Profesionalizante I**  
**Instituto Superior Santo Domingo**  
**Carrera:** Tecnicatura Superior en Desarrollo de Software  
**Profesora:** Nadia Gallardo  
**Alumnos:** Julieta Landra, Ana Valentina Vargas y Ludmila Mansilla
**Año:** 2026

---

## 📘 Descripción del Proyecto

**ReportARG** es un sistema de información que busca **mejorar la comunicación y la participación ciudadana** en los barrios, permitiendo conectar a vecinos, instituciones y organizaciones mediante una aplicación.

El objetivo principal es **centralizar la información local** —como cortes de servicios, reclamos, alertas, eventos y campañas de salud— en una plataforma única, accesible y confiable para toda la comunidad.

---

## 📚 Documentación de Arquitectura

Para consultar las decisiones de arquitectura general, modelo territorial y reglas del sistema, acceder a la documentación del repositorio backend:
- [Arquitectura y Reglas Generales](../reportarg-api/docs/arquitectura_y_reglas.md)
- [Módulo de Reclamos - Sprint 4](../reportarg-api/docs/sprint4_reclamos.md)

---

## 🎯 Objetivos del Sistema

- Facilitar la **difusión de información** oficial y vecinal.  
- Permitir **denuncias y reclamos** con fotos y ubicación geográfica.  
- Fomentar la **organización comunitaria** a través de foros o grupos temáticos.  
- Brindar acceso a **notificaciones en tiempo real** sobre servicios, emergencias y actividades.  
- Integrar **instituciones oficiales** (municipio, policía, hospitales, etc.) para publicar información verificada.

---

## ⚙️ Tecnologías Utilizadas (Stack Actual)

El frontend de ReportARG está construido con tecnologías modernas para asegurar una experiencia rápida, escalable y mantenible:

- **Framework principal:** [Next.js 16](https://nextjs.org/) (App Router).
- **Librería de UI:** [React 19](https://react.dev/).
- **Estilos:** [Tailwind CSS v4](https://tailwindcss.com/) con tokens semánticos propios (`src/styles/tokens.css`) y componentes UI accesibles en `src/components/ui/`.
- **Autenticación:** [NextAuth.js](https://next-auth.js.org/) con soporte para credenciales locales, Google y Facebook.
- **Formularios y Validación:** `react-hook-form` y `zod`.
- **Notificaciones:** `sonner` para toasts (alertas visuales).
- **Cliente HTTP:** Axios configurado en `apiClient.js` con soporte para interceptores y protección SSR.

---

## 🚀 Cómo levantar el proyecto localmente

1. **Instalar dependencias:**  
   En la raíz del proyecto (donde está el `package.json`), ejecuta:
   ```bash
   npm install
   ```

2. **Configurar las variables de entorno:**  
   Crea un archivo `.env` o `.env.local` basado en el archivo `.env.example` incluido en el repositorio y configura los siguientes valores:

   ```env
   # URL base del backend (generalmente http://localhost:3001)
   NEXT_PUBLIC_API_URL=http://localhost:3001

   # Secret para firmar los JWT de NextAuth (obligatorio en todos los entornos, sin fallbacks inseguros en runtime. Generar con: openssl rand -base64 32)
   NEXTAUTH_SECRET=your_nextauth_secret_here

   # URL del frontend (generalmente http://localhost:3000)
   NEXTAUTH_URL=http://localhost:3000

   # Credenciales OAuth de Google (opcional para auth)
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   
   # Credenciales OAuth de Facebook (opcional para auth)
   FACEBOOK_CLIENT_ID=your_facebook_client_id_here
   FACEBOOK_CLIENT_SECRET=your_facebook_client_secret_here
   ```

3. **Ejecutar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   El proyecto estará disponible en [http://localhost:3000](http://localhost:3000).

---

## 📂 Estructura de carpetas principal

- **/src/app/**: Contiene las rutas principales de la aplicación usando el App Router de Next.js, separadas por dominios de negocio:
  - `/ciudadano`: Portal principal para vecinos (explorar, mapa, reclamos propios, notificaciones, perfil).
  - `/institucion`: Portal para instituciones verificadas (bandeja de reclamos, informes, comunicados, explorar, mapa, notificaciones, perfil).
  - `/admin`: Panel de administración global (usuarios, instituciones, solicitudes, ciudades, categorías, reclamos, notificaciones, perfil).
  - `/(auth)` y `/auth`: Rutas públicas de autenticación (`/auth`, `/login`, `/register/citizen`, `/register/institution`, `/verify`, `/forgot-password`, `/reset-password`).
  - `/solicitud-activacion`, `/identidad-visual`, `/presentacion`: Rutas de activación de ciudades y catálogo/presentación institucional.
- **/src/components/**: Todos los componentes reutilizables de React organizados temáticamente (`admin/`, `auth/`, `brand/`, `ciudadano/`, `ciudades/`, `explorar/`, `feed/`, `informes/`, `institucion/`, `landing/`, `layout/`, `mapa/`, `notifications/`, `presentacion/`, `providers/`, `reclamos/`, `ui/`).
- **/src/services/**: Archivos dedicados a interactuar con la API: `apiClient.js` (cliente HTTP base), `authService.js` y `uploadService.js`.
- **/src/styles/**: Hojas de estilo globales.
- **/src/utils/**: Funciones auxiliares, formateadores de fecha, esquemas de validación y constantes globales.

---

## 👥 Roles del Sistema y Accesos

El sistema maneja 3 tipos de roles de usuarios, y las rutas/vistas se protegen usando *middleware* para asegurar que cada rol solo vea lo que le corresponde:

1. **Admin (`admin`)**
   - Tiene acceso total a la gestión del sistema.
   - **Rutas clave:** `/admin`, `/admin/users`, `/admin/institutions`, `/admin/solicitudes`, `/admin/ciudades`, `/admin/categories`, `/admin/reclamos`, `/admin/notificaciones`, `/admin/profile`.
   
2. **Ciudadano (`ciudadano`)**
   - El usuario común, vecino del barrio. Puede generar reclamos, visualizar el mapa público y participar en el feed comunitario.
   - **Rutas clave:** `/ciudadano`, `/ciudadano/reclamos`, `/ciudadano/reclamos/nuevo`, `/ciudadano/reclamos/[id]`, `/ciudadano/mapa`, `/ciudadano/explorar`, `/ciudadano/notificaciones`, `/ciudadano/profile`.

3. **Institución (`institucion`)**
   - Cuentas para organizaciones (ej. municipalidad, policía, hospital). Pueden operar únicamente según su estado de verificación y las capacidades que tengan explícitamente autorizadas (por ejemplo, publicar comunicados o gestionar reclamos, siendo estas independientes entre sí).
   - **Rutas clave:** `/institucion`, `/institucion/reclamos`, `/institucion/reclamos/[id]`, `/institucion/informes`, `/institucion/comunicados`, `/institucion/comunicados/nuevo`, `/institucion/explorar`, `/institucion/mapa`, `/institucion/notificaciones`, `/institucion/profile`.

> **Nota:** Todos los roles (incluyendo ciudadanos e instituciones) tienen acceso al panel de su perfil en `/profile` (o el correspondiente de su portal) para modificar su información, contraseña y visualizar sus configuraciones.
