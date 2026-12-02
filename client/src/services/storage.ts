const TOKEN_KEY = 'eventhub_token';
const GUEST_FAVORITES_KEY = 'eventhub_guest_favorites';

export const storage = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
  },
  clearToken() {
    localStorage.removeItem(TOKEN_KEY);
  },
  getGuestFavorites(): string[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(GUEST_FAVORITES_KEY) ?? '[]');
      return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  },
  setGuestFavorites(ids: string[]) {
    localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(ids));
  },
};
