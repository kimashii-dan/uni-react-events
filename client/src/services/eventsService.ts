import { request } from './api';
import { cache } from './cache';
import { CATEGORIES, CITIES, DEFAULT_QUERY, FORMATS, ORDER_OPTIONS, PAGE_SIZES, SORT_OPTIONS } from '../constants';
import type { Event, EventQuery, Paginated } from '../types';

const QUERY_KEYS: (keyof EventQuery)[] = ['search', 'category', 'city', 'format', 'minPrice', 'maxPrice', 'available', 'sort', 'order', 'page', 'pageSize'];

export function toSearchParams(query: EventQuery): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of QUERY_KEYS) {
    const value = query[key];
    if (value === DEFAULT_QUERY[key] || value === '' || value === false) continue;
    params.set(key, String(value));
  }
  return params;
}

async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get<T>(key);
  if (hit !== undefined) return hit;
  const data = await load();
  cache.set(key, data);
  return data;
}

export const eventsService = {
  list(query: EventQuery, signal?: AbortSignal) {
    const qs = toSearchParams(query).toString();
    const key = `events?${qs}`;
    return cached(key, () => request<Paginated<Event>>(`/events?${qs}`, { signal }));
  },
  get(id: string, signal?: AbortSignal) {
    return cached(`events/${id}`, () => request<Event>(`/events/${encodeURIComponent(id)}`, { signal }));
  },
};

const priceFormat = new Intl.NumberFormat('en-US');
const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export function formatAmount(amount: number) {
  return `${priceFormat.format(amount)} ₸`;
}

export function formatPrice(price: number) {
  return price === 0 ? 'Free' : formatAmount(price);
}

export function formatDateTime(iso: string) {
  return dateFormat.format(new Date(iso));
}

export function isPast(event: Event) {
  return new Date(event.startsAt).getTime() <= Date.now();
}

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | '' {
  return allowed.find((item) => item === value) ?? '';
}

function digits(value: string | null) {
  return value && /^\d+$/.test(value) ? value : '';
}

export function parseQuery(params: URLSearchParams): EventQuery {
  const page = Number(params.get('page'));
  const pageSize = Number(params.get('pageSize'));
  return {
    search: params.get('search')?.trim() ?? '',
    category: pick(params.get('category'), CATEGORIES),
    city: pick(params.get('city'), CITIES),
    format: pick(params.get('format'), FORMATS),
    minPrice: digits(params.get('minPrice')),
    maxPrice: digits(params.get('maxPrice')),
    available: params.get('available') === 'true',
    sort: pick(params.get('sort'), SORT_OPTIONS.map((o) => o.value)) || DEFAULT_QUERY.sort,
    order: pick(params.get('order'), ORDER_OPTIONS.map((o) => o.value)) || DEFAULT_QUERY.order,
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_QUERY.pageSize,
  };
}

const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export function formatDate(iso: string) {
  return dayFormat.format(new Date(iso));
}
