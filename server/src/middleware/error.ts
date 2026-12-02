import type { ErrorRequestHandler, RequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const notFound: RequestHandler = (_req, _res, next) => {
  next(new HttpError(404, 'Route not found'));
};

function resolve(err: unknown): [number, string] {
  if (err instanceof HttpError) return [err.status, err.message];
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    return [400, issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message];
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return [409, 'Resource already exists'];
    if (err.code === 'P2025') return [404, 'Resource not found'];
  }
  if (err instanceof SyntaxError && 'type' in err && err.type === 'entity.parse.failed') return [400, 'Invalid JSON body'];
  return [500, 'Internal server error'];
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const [status, message] = resolve(err);
  if (status === 500) console.error(err);
  res.status(status).json({ error: { message } });
};
