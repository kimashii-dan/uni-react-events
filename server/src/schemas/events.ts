import { z } from 'zod';
import { Category, City, Format } from '@prisma/client';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');

export const eventsQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.enum(Category).optional(),
  city: z.enum(City).optional(),
  format: z.enum(Format).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  dateFrom: date.optional(),
  dateTo: date.optional(),
  available: z.enum(['true', 'false']).optional(),
  sort: z.enum(['startsAt', 'price', 'title']).default('startsAt'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
});
