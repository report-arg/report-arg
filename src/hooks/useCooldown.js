'use client';

import { useCallback, useEffect, useState } from 'react';

export function useCooldown(initialSeconds = 0) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = setTimeout(() => setSeconds((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const start = useCallback((duration) => {
    setSeconds(duration);
  }, []);

  const reset = useCallback(() => {
    setSeconds(0);
  }, []);

  return { seconds, isActive: seconds > 0, start, reset };
}

export default useCooldown;

