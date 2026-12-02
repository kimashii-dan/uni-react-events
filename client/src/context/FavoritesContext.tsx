import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import { favoritesService } from '../services/favoritesService';
import { storage } from '../services/storage';

export interface FavoritesContextValue {
  ids: string[];
  isFavorite: (eventId: string) => boolean;
  toggle: (eventId: string) => Promise<void>;
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function without(ids: string[], id: string) {
  return ids.filter((item) => item !== id);
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const userId = status === 'authenticated' && user ? user.id : null;
  const [guestIds, setGuestIds] = useState<string[]>(() => storage.getGuestFavorites());
  const [remote, setRemote] = useState<{ userId: string; ids: string[] } | null>(null);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    favoritesService
      .list(controller.signal)
      .then((list) => setRemote({ userId, ids: list.map((f) => f.eventId) }))
      .catch(() => {
        if (!controller.signal.aborted) setRemote({ userId, ids: [] });
      });
    return () => controller.abort();
  }, [userId]);

  const userIds = useMemo(() => (userId && remote?.userId === userId ? remote.ids : []), [userId, remote]);
  const ids = userId ? userIds : guestIds;

  const toggle = useCallback(
    async (eventId: string) => {
      if (!userId) {
        const next = guestIds.includes(eventId) ? without(guestIds, eventId) : [...guestIds, eventId];
        storage.setGuestFavorites(next);
        setGuestIds(next);
        return;
      }
      const wasFavorite = userIds.includes(eventId);
      const apply = (add: boolean) =>
        setRemote((prev) => {
          const current = prev?.userId === userId ? prev.ids : [];
          return { userId, ids: add ? [...without(current, eventId), eventId] : without(current, eventId) };
        });
      apply(!wasFavorite);
      try {
        if (wasFavorite) await favoritesService.remove(eventId);
        else await favoritesService.add(eventId);
      } catch {
        apply(wasFavorite);
      }
    },
    [userId, guestIds, userIds],
  );

  const value = useMemo(
    () => ({ ids, isFavorite: (eventId: string) => ids.includes(eventId), toggle }),
    [ids, toggle],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
