import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AppSidebar from '@/components/layout/AppSidebar';
import AppBottomNav from '@/components/layout/AppBottomNav';
import AppShell from '@/components/layout/AppShell';

let mockPathname = '/ciudadano/reclamos/42';
jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));
jest.mock('next/link', () => {
  const Link = ({ href, children, ...rest }) => <a href={href} {...rest}>{children}</a>;
  Link.displayName = 'Link';
  return Link;
});
jest.mock('next/image', () => {
  // eslint-disable-next-line @next/next/no-img-element
  const Img = ({ alt }) => <img alt={alt} />;
  Img.displayName = 'Img';
  return Img;
});
jest.mock('next-auth/react', () => ({ signOut: jest.fn() }));

const NAV = [
  { href: '/ciudadano', label: 'Inicio' },
  { href: '/ciudadano/reclamos', label: 'Mis Reclamos', shortLabel: 'Reclamos', badge: 2 },
  { href: '/ciudadano/notificaciones', label: 'Notificaciones', disabled: true, disabledReason: 'Ciudad inactiva' },
];

describe('AppSidebar', () => {
  it('marca la sección de una subruta sin activar la raíz', () => {
    render(<AppSidebar navigation={NAV} />);
    expect(screen.getByRole('link', { name: /Mis Reclamos/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current');
  });

  it('muestra el contador y bloquea los items deshabilitados', () => {
    render(<AppSidebar navigation={NAV} />);
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Notificaciones/ })).toHaveAttribute('aria-disabled', 'true');
  });

  it('cierra con Escape cuando está abierto en mobile', () => {
    const onClose = jest.fn();
    render(<AppSidebar navigation={NAV} open onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});

describe('AppBottomNav', () => {
  it('usa la etiqueta corta y conserva el nombre completo accesible', () => {
    render(<AppBottomNav tabs={NAV} />);
    const link = screen.getByRole('link', { name: 'Mis Reclamos' });
    expect(link).toHaveTextContent('Reclamos');
    expect(link).toHaveAttribute('aria-current', 'page');
  });
});

describe('AppShell', () => {
  it('ofrece saltar al contenido principal', () => {
    render(<AppShell>Contenido</AppShell>);
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', '#contenido');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenido');
  });

  it('permite contraer y expandir la barra lateral en desktop persistiendo la preferencia', () => {
    window.localStorage.clear();
    render(
      <AppShell sidebar={<AppSidebar navigation={NAV} />}>
        Contenido
      </AppShell>
    );
    const toggle = screen.getByRole('button', { name: 'Contraer barra lateral' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(toggle);
    const expandir = screen.getByRole('button', { name: 'Expandir barra lateral' });
    expect(expandir).toHaveAttribute('aria-expanded', 'false');
    expect(window.localStorage.getItem('reportarg_sidebar_collapsed')).toBe('true');

    fireEvent.click(expandir);
    expect(screen.getByRole('button', { name: 'Contraer barra lateral' })).toHaveAttribute('aria-expanded', 'true');
    expect(window.localStorage.getItem('reportarg_sidebar_collapsed')).toBe('false');
  });
});
