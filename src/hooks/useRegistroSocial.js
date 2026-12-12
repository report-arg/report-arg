'use client';

import { useEffect, useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { getHomeByRole } from '@/utils/authRedirect';
import { iniciarConProveedor } from '@/utils/socialAuth';
import { clearSessionCache } from '@/services/apiClient';

const ERRORES_URL = {
  SinCorreo:
    'Tu cuenta de Facebook no comparte un correo electrónico. Registrate con correo y contraseña.',
};

async function leerRespuesta(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(data.error || data.mensaje), {
      response: { status: response.status, data },
    });
  }
  return data;
}

/**
 * Registro con Google/Facebook: precarga la identidad verificada, envía el alta
 * e inicia la sesión.
 * @param {'citizen'|'institution'} tipo
 * @param {(identidad: Object) => void} onIdentidad
 */
export function useRegistroSocial(tipo, onIdentidad) {
  // modoSocial: la persona volvió de Google/Facebook y solo completa sus datos
  const [modoSocial, setModoSocial] = useState(false);
  const [identidad, setIdentidad] = useState(null);
  const [socialLoading, setSocialLoading] = useState(null);
  const [errorSocial, setErrorSocial] = useState('');

  useEffect(() => {
    let activo = true;
    const params = new URLSearchParams(window.location.search);
    const codigo = params.get('error');
    if (codigo) setErrorSocial(ERRORES_URL[codigo] || 'No se pudo completar el acceso. Intentá nuevamente.');
    if (params.get('social') !== '1') return undefined;

    setModoSocial(true);
    fetch('/api/registro-social')
      .then(leerRespuesta)
      .then((data) => {
        if (!activo) return;
        setIdentidad(data);
        onIdentidad(data);
      })
      .catch((error) => {
        if (!activo) return;
        setModoSocial(false);
        setErrorSocial(error.message);
      });
    return () => {
      activo = false;
    };
    // Solo al montar la pantalla
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const elegirProveedor = async (provider) => {
    setErrorSocial('');
    setSocialLoading(provider);
    try {
      await iniciarConProveedor(provider, { registro: tipo, callbackUrl: `/register/${tipo}` });
    } catch {
      setSocialLoading(null);
      setErrorSocial('No se pudo conectar con el proveedor seleccionado.');
    }
  };

  const registrar = async (datos) => {
    const response = await fetch('/api/registro-social', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo, datos }),
    });
    await leerRespuesta(response);
  };

  // Devuelve la ruta de destino, o el login si la sesión automática no se pudo abrir
  const ingresar = async () => {
    const result = await signIn('social-pendiente', { redirect: false });
    if (!result?.ok || result.error) return '/login';
    clearSessionCache();
    const session = await getSession();
    return getHomeByRole(session?.user?.role, { ciudadActiva: session?.user?.ciudadActiva });
  };

  return { modoSocial, identidad, socialLoading, errorSocial, elegirProveedor, registrar, ingresar };
}
