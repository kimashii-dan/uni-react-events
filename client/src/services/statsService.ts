import { request } from './api';
import type { Stats } from '../types';

export interface BarDatum {
  label: string;
  value: number;
  to: string;
}

export const statsService = {
  get(signal?: AbortSignal) {
    return request<Stats>('/stats', { signal });
  },
};

export function toChartData(stats: Stats): { byCategory: BarDatum[]; byCity: BarDatum[] } {
  return {
    byCategory: stats.byCategory.map((c) => ({ label: c.category, value: c.count, to: `/events?category=${c.category}` })),
    byCity: stats.byCity.map((c) => ({ label: c.city, value: c.count, to: `/events?city=${c.city}` })),
  };
}
