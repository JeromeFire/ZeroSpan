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

  const json = await res.json().catch(() => null);

  // 后端异常过滤器格式: { success: false, errorCode, errorMessage }
  if (json && json.success === false) {
    throw new Error(json.errorMessage || `请求失败 (${res.status})`);
  }

  // HTTP 层错误（4xx/5xx）且非标准格式
  if (!res.ok) {
    const serverMsg = json?.message || json?.data?.message;
    throw new Error(serverMsg || `请求失败 (${res.status})`);
  }

  // TransformInterceptor 业务层 code !== 200
  const inner = json?.data;
  if (inner && inner.code !== 200) {
    throw new Error(inner.message || '请求失败');
  }

  return inner?.data;
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint),
  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
};
