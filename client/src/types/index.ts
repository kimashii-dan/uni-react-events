export type Category = 'concert' | 'conference' | 'workshop' | 'sport' | 'theatre' | 'festival' | 'meetup' | 'exhibition';
export type City = 'Almaty' | 'Astana' | 'Shymkent' | 'Karaganda' | 'Aktobe' | 'Atyrau';
export type Format = 'offline' | 'online';
export type SortField = 'startsAt' | 'price';
export type SortOrder = 'asc' | 'desc';

export interface Event {
  id: string;
  title: string;
  description: string;
  category: Category;
  city: City;
  venue: string;
  format: Format;
  startsAt: string;
  price: number;
  capacity: number;
  seatsTaken: number;
  seatsLeft: number;
  imageUrl: string;
  createdAt: string;
}

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  event: Event;
}

export interface Favorite {
  id: string;
  userId: string;
  eventId: string;
  createdAt: string;
  event: Event;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Stats {
  totalEvents: number;
  upcomingEvents: number;
  myTickets: number;
  mySpent: number;
  byCategory: { category: Category; count: number }[];
  byCity: { city: City; count: number }[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface EventQuery {
  search: string;
  category: Category | '';
  city: City | '';
  format: Format | '';
  minPrice: string;
  maxPrice: string;
  available: boolean;
  sort: SortField;
  order: SortOrder;
  page: number;
  pageSize: number;
}
