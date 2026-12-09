import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import StatusBadge from '@/components/ui/StatusBadge';
import Card from '@/components/ui/Card';
import KpiCard from '@/components/ui/KpiCard';
import Alert from '@/components/ui/Alert';
import PageSection from '@/components/ui/PageSection';
import FilterBar from '@/components/ui/FilterBar';
import Tabs, { getTabPanelProps } from '@/components/ui/Tabs';
import Avatar from '@/components/ui/Avatar';
import Drawer from '@/components/ui/Drawer';
import DataTable from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import ConfirmModal from '@/components/ui/ConfirmModal';
import HelpTooltip from '@/components/ui/HelpTooltip';
import { cn } from '@/utils/cn';
import { CLAIM_STATUSES, getEstadoConfig } from '@/utils/reclamoStatus';

jest.mock('next/link', () => {
  const Link = ({ href, children, ...rest }) => <a href={href} {...rest}>{children}</a>;
  Link.displayName = 'Link';
  return Link;
});

describe('cn()', () => {
  it('resuelve conflictos de Tailwind y conserva las utilidades propias', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
    expect(cn('text-caption', 'text-fg')).toBe('text-caption text-fg');
    expect(cn('text-caption', 'text-heading')).toBe('text-heading');
  });
});

describe('Estados de reclamo', () => {
  it('cada estado lee sus tokens y tiene un color sólido para mapas', () => {
    CLAIM_STATUSES.forEach((estado) => {
      const cfg = getEstadoConfig(estado);
      expect(cfg.bg).toMatch(/^var\(--estado-/);
      expect(cfg.solid).toMatch(/^#[0-9a-f]{6}$/);
    });
    expect(getEstadoConfig('Desconocido').label).toBe('Desconocido');
  });
});

describe('Button', () => {
  it('bloquea clics mientras carga y lo anuncia', () => {
    const onClick = jest.fn();
    render(<Button loading onClick={onClick} disabled={false}>Guardar</Button>);
    const button = screen.getByRole('button', { name: 'Guardar' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('className del consumidor gana sobre el tamaño base', () => {
    render(<Button className="px-8">Ir</Button>);
    expect(screen.getByRole('button')).toHaveClass('px-8');
    expect(screen.getByRole('button')).not.toHaveClass('px-4');
  });
});

describe('Badge y StatusBadge', () => {
  it('Badge usa tokens semánticos', () => {
    render(<Badge variant="danger">Error</Badge>);
    expect(screen.getByText('Error').parentElement).toHaveClass('bg-danger-subtle', 'text-danger');
  });

  it('StatusBadge de reclamo toma los colores del estado', () => {
    render(<StatusBadge status="Resuelto" />);
    const badge = screen.getByText('Resuelto').parentElement;
    expect(badge.style.backgroundColor).toBe('var(--estado-resuelto-bg)');
  });
});

describe('Card y KpiCard', () => {
  it('Card muestra título y contenido', () => {
    render(<Card title="Resumen">Contenido</Card>);
    expect(screen.getByRole('heading', { name: 'Resumen' })).toBeInTheDocument();
  });

  it('KpiCard seleccionable es un botón con aria-pressed', () => {
    const onSelect = jest.fn();
    render(<KpiCard label="Pendientes" value={12} selected onSelect={onSelect} />);
    const button = screen.getByRole('button', { name: /Pendientes/ });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(button);
    expect(onSelect).toHaveBeenCalled();
  });

  it('KpiCard sin interacción no es un botón', () => {
    render(<KpiCard label="Total" value={3} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('Alert, PageSection y FilterBar', () => {
  it('Alert danger se anuncia como alerta', () => {
    render(<Alert tone="danger" title="Falló">Detalle</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('Falló');
  });

  it('PageSection nivel 1 renderiza el h1 de la página', () => {
    render(<PageSection level={1} title="Reclamos" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Reclamos' })).toBeInTheDocument();
  });

  it('FilterBar ofrece limpiar filtros', () => {
    const onClear = jest.fn();
    render(<FilterBar onClear={onClear}><input aria-label="Buscar" /></FilterBar>);
    fireEvent.click(screen.getByRole('button', { name: /Limpiar filtros/ }));
    expect(onClear).toHaveBeenCalled();
    expect(screen.getByRole('group', { name: 'Filtros' })).toBeInTheDocument();
  });
});

describe('Tabs', () => {
  const tabs = [{ value: 'a', label: 'Pendientes', count: 2 }, { value: 'b', label: 'Aprobadas' }];

  it('marca la pestaña activa y navega con flechas', () => {
    const onChange = jest.fn();
    render(<Tabs idBase="sol" tabs={tabs} value="a" onChange={onChange} label="Solicitudes" />);
    const first = screen.getByRole('tab', { name: /Pendientes/ });
    expect(first).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('getTabPanelProps vincula el panel con su pestaña', () => {
    expect(getTabPanelProps('sol', 'a')).toMatchObject({ role: 'tabpanel', 'aria-labelledby': 'sol-tab-a' });
  });
});

describe('Avatar', () => {
  it('muestra iniciales cuando no hay foto', () => {
    render(<Avatar name="Municipalidad de Paraná" />);
    expect(screen.getByRole('img', { name: 'Municipalidad de Paraná' })).toHaveTextContent('MD');
  });
});

describe('Drawer y Modal', () => {
  it('Drawer cierra con Escape', () => {
    const onClose = jest.fn();
    render(<Drawer isOpen onClose={onClose} title="Menú">Links</Drawer>);
    expect(screen.getByRole('dialog', { name: 'Menú' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('Modal nombra el diálogo con su título', () => {
    render(<Modal isOpen onClose={() => {}} title="Detalle" description="Datos del reclamo">Cuerpo</Modal>);
    const dialog = screen.getByRole('dialog', { name: 'Detalle' });
    expect(dialog).toHaveAccessibleDescription('Datos del reclamo');
  });

  it('ConfirmModal no confirma dos veces mientras carga', () => {
    const onConfirm = jest.fn();
    render(<ConfirmModal isOpen onClose={() => {}} onConfirm={onConfirm} title="Eliminar" loading loadingText="Eliminando" />);
    const confirmar = screen.getByRole('button', { name: /Eliminando/ });
    expect(confirmar).toBeDisabled();
    fireEvent.click(confirmar);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

describe('DataTable', () => {
  const columns = [{ key: 'titulo', header: 'Título' }, { key: 'estado', header: 'Estado' }];

  it('distingue error de vacío', () => {
    const { rerender } = render(<DataTable caption="Reclamos" columns={columns} rows={[]} error="Sin conexión" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión');
    rerender(<DataTable caption="Reclamos" columns={columns} rows={[]} />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('No hay resultados')).toBeInTheDocument();
  });

  it('renderiza filas con su caption accesible', () => {
    render(<DataTable caption="Reclamos" columns={columns} rows={[{ id: 1, titulo: 'Bache', estado: 'Pendiente' }]} />);
    expect(screen.getByRole('table', { name: 'Reclamos' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Bache' })).toBeInTheDocument();
  });
});

describe('HelpTooltip', () => {
  it('vincula el botón con el texto de ayuda', () => {
    render(<HelpTooltip content="Solo lo ve la institución" />);
    const button = screen.getByRole('button', { name: 'Más información' });
    fireEvent.click(button);
    expect(button).toHaveAccessibleDescription('Solo lo ve la institución');
  });
});
