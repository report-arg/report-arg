'use client';

import { useCallback, useEffect, useState } from 'react';
import { authService } from '@/services/authService';
import { getFriendlyAuthErrorMessage } from '@/utils/authErrorMessages';

export function useLocalidades(provincia, limit = 1500) {
  const [localidades, setLocalidades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!provincia) {
      setLocalidades([]);
      setLoading(false);
      setError('');
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError('');

    authService
      .getLocalidades({ provincia, limit })
      .then((res) => {
        if (!isMounted) return;
        const lista = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setLocalidades(
          lista.map((loc) => ({
            value: loc.nombre,
            label: loc.nombre,
            activa: Boolean(loc.activa),
          }))
        );
      })
      .catch((err) => {
        if (!isMounted) return;
        setLocalidades([]);
        setError(
          getFriendlyAuthErrorMessage(
            err,
            'No pudimos cargar las localidades de esta provincia. Intentá nuevamente.'
          )
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [provincia, limit, reloadKey]);

  return { localidades, loading, error, retry };
}

export default useLocalidades;
