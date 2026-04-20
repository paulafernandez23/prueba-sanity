import { useState, useEffect } from 'react';
import { client } from '../lib/sanityClient';
import type { Noticia } from '../lib/types';
import { queries } from '../lib/types';

interface UseSanityReturn {
  noticias: Noticia[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useSanityNoticias(): UseSanityReturn {
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  const fetchNoticias = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await client.fetch<Noticia[]>(queries.allNoticias);
      setNoticias(data || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error desconocido al conectar con Sanity';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNoticias(); }, []);

  return { noticias, loading, error, refetch: fetchNoticias };
}
