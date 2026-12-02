import { useCallback, useEffect, useRef, useState } from 'react';

interface FetchState<T> {
  key: string | null;
  data: T | null;
  error: Error | null;
}

export function useFetch<T>(key: string | null, fetcher: (signal: AbortSignal) => Promise<T>) {
  const fetcherRef = useRef(fetcher);
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState<FetchState<T>>({ key: null, data: null, error: null });
  const requestKey = key === null ? null : `${key}#${nonce}`;

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (requestKey === null) return;
    const controller = new AbortController();
    fetcherRef.current(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ key: requestKey, data, error: null });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ key: requestKey, data: null, error: error instanceof Error ? error : new Error(String(error)) });
        }
      },
    );
    return () => controller.abort();
  }, [requestKey]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const loading = requestKey !== null && state.key !== requestKey;

  return { data: state.data, loading, error: loading ? null : state.error, reload };
}
