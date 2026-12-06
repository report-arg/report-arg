'use client';

import { useState, useEffect } from 'react';
import { authService } from '@/services/authService';

export function useLocalidades(provincia, limit = 1500) {
  const [localidades, setLocalidades] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!provincia) {
      setLocalidades([]);
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);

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
      .catch(() => {
        if (isMounted) setLocalidades([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [provincia, limit]);

  return { localidades, loading };
}

export default useLocalidades;

