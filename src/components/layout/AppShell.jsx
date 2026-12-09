/**
 * Shell único de los tres roles: sidebar fijo de 256px en desktop (drawer en
 * mobile), barra superior y contenido con ancho máximo de 1280px. Cada rol
 * arma su navegación en su layout.js y la pasa por estos espacios.
 */
export default function AppShell({ sidebar, navbar, bottomNav, children }) {
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-bg text-fg">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[1200] focus:px-4 focus:py-2 focus:rounded-control focus:bg-surface focus:text-fg focus:shadow-floating"
      >
        Saltar al contenido
      </a>
      {sidebar}
      <div className={`md:pl-[var(--sidebar-width)] flex flex-col min-h-screen min-w-0 ${bottomNav ? "pb-20 md:pb-0" : ""}`}>
        {navbar}
        <main id="contenido" tabIndex={-1} className="flex-1 w-full max-w-[var(--container-max)] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 focus:outline-hidden">
          {children}
        </main>
      </div>
      {bottomNav}
    </div>
  );
}
