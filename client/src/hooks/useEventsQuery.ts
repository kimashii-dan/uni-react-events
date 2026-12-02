import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { DEFAULT_QUERY } from '../constants';
import { parseQuery, toSearchParams } from '../services/eventsService';
import type { EventQuery } from '../types';

export function useEventsQuery() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseQuery(searchParams), [searchParams]);
  const key = useMemo(() => toSearchParams(query).toString(), [query]);

  const setParams = useCallback(
    (patch: Partial<EventQuery>) => {
      const filterChanged = (Object.keys(patch) as (keyof EventQuery)[]).some(
        (name) => name !== 'page' && patch[name] !== query[name],
      );
      const merged = { ...query, ...patch, page: filterChanged ? 1 : (patch.page ?? query.page) };
      const next = toSearchParams(parseQuery(toSearchParams(merged)));
      if (next.toString() !== key) setSearchParams(next);
    },
    [query, key, setSearchParams],
  );

  const reset = useCallback(() => {
    if (key !== toSearchParams(DEFAULT_QUERY).toString()) setSearchParams(new URLSearchParams());
  }, [key, setSearchParams]);

  return { query, key, setParams, reset };
}
