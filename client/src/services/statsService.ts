import { request } from './api';
import type { Stats } from '../types';

export const statsService = {
  get(signal?: AbortSignal) {
    return request<Stats>('/stats', { signal });
  },
};
