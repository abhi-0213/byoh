import { useCallback, useEffect, useState } from 'react';

type State<T> = {
  data: T;
  loading: boolean;
  error: string | null;
  fromApi: boolean;
  refresh: () => void;
};

/**
 * Load from API; fall back to local mock data when backend is offline.
 * One codebase works in demo mode and against live FastAPI.
 */
export function useRemoteData<T>(
  loader: () => Promise<T>,
  fallback: T,
  deps: unknown[] = [],
): State<T> {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromApi, setFromApi] = useState(false);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    loader()
      .then((result) => {
        if (!alive) return;
        setData(result);
        setFromApi(true);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setData(fallback);
        setFromApi(false);
        setError(err instanceof Error ? err.message : 'Using offline demo data');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps]);

  return { data, loading, error, fromApi, refresh };
}
