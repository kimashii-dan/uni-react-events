const TTL_MS = 60_000;

const store = new Map<string, { data: unknown; expires: number }>();

export const cache = {
  get<T>(key: string): T | undefined {
    const entry = store.get(key);
    if (!entry) return undefined;
    if (entry.expires < Date.now()) {
      store.delete(key);
      return undefined;
    }
    return entry.data as T;
  },
  set(key: string, data: unknown) {
    store.set(key, { data, expires: Date.now() + TTL_MS });
  },
  invalidate(prefix: string) {
    for (const key of store.keys()) if (key.startsWith(prefix)) store.delete(key);
  },
};
