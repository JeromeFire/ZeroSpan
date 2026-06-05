import { API_BASE_URL } from './constants';

// 服务器响应格式：{ success, data: { code, data, message }, traceId }
interface WrappedResponse<T> {
  success: boolean;
  data: ApiResponse<T>;
  traceId?: string;
}

interface ApiResponse<T> {
  code: number;
  data: T;
  message?: string;
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`API Error: ${res.status} ${res.statusText}`);
  }

  const json: WrappedResponse<T> = await res.json();

  // TransformInterceptor 包装层
  if (!json.success) {
    throw new Error('Request failed');
  }

  // PublicController 返回的业务层
  const inner = json.data;
  if (inner.code !== 200) {
    throw new Error(inner.message || 'Unknown API error');
  }

  return inner.data;
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint),
  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
};
