import type { Category, City, EventQuery, Format, SortField, SortOrder } from './types';

export const CATEGORIES: Category[] = ['concert', 'conference', 'workshop', 'sport', 'theatre', 'festival', 'meetup', 'exhibition'];
export const CITIES: City[] = ['Almaty', 'Astana', 'Shymkent', 'Karaganda', 'Aktobe', 'Atyrau'];
export const FORMATS: Format[] = ['offline', 'online'];
export const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'startsAt', label: 'Date' },
  { value: 'price', label: 'Price' },
];
export const ORDER_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'asc', label: 'Ascending' },
  { value: 'desc', label: 'Descending' },
];
export const PAGE_SIZES = [6, 12, 24];
export const SEARCH_DEBOUNCE_MS = 400;

export const DEFAULT_QUERY: EventQuery = {
  search: '',
  category: '',
  city: '',
  format: '',
  minPrice: '',
  maxPrice: '',
  available: false,
  sort: 'startsAt',
  order: 'asc',
  page: 1,
  pageSize: 12,
};
