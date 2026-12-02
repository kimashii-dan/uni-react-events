import { request } from './api';
import type { Favorite } from '../types';

export const favoritesService = {
  list(signal?: AbortSignal) {
    return request<Favorite[]>('/favorites', { signal });
  },
  add(eventId: string) {
    return request<Favorite>(`/favorites/${encodeURIComponent(eventId)}`, { method: 'POST' });
  },
  remove(eventId: string) {
    return request<void>(`/favorites/${encodeURIComponent(eventId)}`, { method: 'DELETE' });
  },
};
