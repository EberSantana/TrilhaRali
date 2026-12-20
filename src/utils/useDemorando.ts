import { useEffect, useState } from 'react';

/** Vira true quando `ativo` fica ligado por mais de `ms` (para avisar que a conexão está lenta). */
export function useDemorando(ativo: boolean, ms = 5000): boolean {
  const [demorando, setDemorando] = useState(false);
  useEffect(() => {
    setDemorando(false);
    if (!ativo) return;
    const id = window.setTimeout(() => setDemorando(true), ms);
    return () => window.clearTimeout(id);
  }, [ativo, ms]);
  return demorando;
}
