// Las pantallas de acceso tienen paneles con colores propios: se muestran siempre en tema claro.
export default function AuthLayout({ children }) {
  return <div className="theme-light min-h-screen bg-bg text-fg">{children}</div>;
}
