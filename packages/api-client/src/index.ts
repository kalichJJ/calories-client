import type {
  AuthResponse,
  DiaryEntryResponse,
  DiaryDay,
  EntryInput,
  FoodPage,
  MealEntityResponse,
  RecipePage,
  User,
  FoodInput,
} from '@calories/contracts';

// In development the browser talks to the Vite origin and Vite proxies /api to the backend.
// A full URL can still be supplied for staging/production deployments.
const baseUrl = import.meta.env?.VITE_API_URL ?? '';
let accessToken: string | null = localStorage.getItem('calories.accessToken');

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly details: unknown,
  ) {
    super(`API request failed (${status})`);
  }
}

async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers, credentials: 'include' });
  if (response.status === 401 && !retried && path !== '/api/v1/auth/refresh') {
    try {
      await request('/api/v1/auth/refresh', { method: 'POST' }, true);
      return request<T>(path, init, true);
    } catch {
      clearToken();
    }
  }
  if (!response.ok)
    throw new ApiError(response.status, await response.json().catch(() => undefined));
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function setToken(token: string) {
  accessToken = token;
  localStorage.setItem('calories.accessToken', token);
}

export function clearToken() {
  accessToken = null;
  localStorage.removeItem('calories.accessToken');
}

export const api = {
  me: () => request<User>('/api/v1/auth/me'),
  login: async (body: { phone: string; password: string }) => {
    const result = await request<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    setToken(result.access_token);
    return result;
  },
  register: async (body: Record<string, unknown>) => {
    const result = await request<AuthResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    setToken(result.access_token);
    return result;
  },
  logout: async () => {
    await request<void>('/api/v1/auth/logout', { method: 'POST' });
    clearToken();
  },
  diaryDay: (date: string) =>
    request<DiaryDay>(`/api/v1/diary-days?date=${encodeURIComponent(date)}`),
  createMeal: (dayId: string, body: { name: string }) =>
    request<MealEntityResponse>(`/api/v1/diary-days/${dayId}/meals`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  createEntry: (mealId: string, body: EntryInput) =>
    request<DiaryEntryResponse>(`/api/v1/meals/${mealId}/entries`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  foods: (params = '') => request<FoodPage>(`/api/v1/foods${params ? `?${params}` : ''}`),
  recipes: (params = '') => request<RecipePage>(`/api/v1/recipes${params ? `?${params}` : ''}`),

  createFood: (body: FoodInput) =>
    request('/api/v1/foods', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
};
