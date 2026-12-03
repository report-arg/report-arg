import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Button from '@/components/ui/Button';
import { NAV_LINKS } from '@/utils/landingData';

const ACCOUNT_LINKS = [
  { href: '/login', label: 'Iniciar sesión' },
  { href: '/register/citizen', label: 'Registro de ciudadanos' },
  { href: '/register/institution', label: 'Registro de instituciones' },
];

export default function LandingFooter() {
  return (
    <footer className="lnd-footer">
      <div className="lnd-footer-cta">
        <div>
          <h2>Sumate a ReportARG</h2>
          <p>Creá tu cuenta como ciudadano o registrá tu institución.</p>
        </div>
        <div className="lnd-footer-cta-actions">
          <Button href="/auth" size="lg" className="lnd-cta lnd-cta--accent" rightIcon={<ArrowRight size={18} aria-hidden />}>
            Crear cuenta
          </Button>
          <Button href="/login" size="lg" className="lnd-cta lnd-cta--glass">Iniciar sesión</Button>
        </div>
      </div>

      <div className="lnd-footer-inner">
        <div className="lnd-footer-brand">
          <img src="/logo.png" alt="ReportARG" />
          <p>Plataforma de participación ciudadana que conecta a ciudadanos e instituciones en Argentina.</p>
        </div>

        <nav aria-label="Plataforma" className="lnd-footer-col">
          <h3>Plataforma</h3>
          <ul>{NAV_LINKS.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}</ul>
        </nav>

        <nav aria-label="Cuenta" className="lnd-footer-col">
          <h3>Cuenta</h3>
          <ul>{ACCOUNT_LINKS.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
        </nav>
      </div>

      <div className="lnd-footer-bottom">
        <span>© {new Date().getFullYear()} ReportARG. Todos los derechos reservados.</span>
        <span>Hecho en Argentina</span>
      </div>
    </footer>
  );
}
