import { request } from '@umijs/max';

export interface TokenItem {
  id?: number;
  chainId?: number;
  chainName?: string;
  symbol?: string;
  aliasName?: string;
  address?: string;
  decimals?: number;
  icon?: string;
  onChainName?: string;
  status?: number;
  createTime?: string;
  updateTime?: string;
}

export interface TokenListResult {
  list: TokenItem[];
  total: number;
}

/** 获取 Token 列表 GET /api/token */
export async function getTokens(
  params?: { page?: number; pageSize?: number; symbol?: string; chainId?: number },
  options?: { [key: string]: any },
) {
  return request<TokenListResult>('/api/token', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

/** 创建 Token POST /api/token */
export async function createToken(body: Partial<TokenItem>, options?: { [key: string]: any }) {
  return request<TokenItem>('/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 更新 Token PUT /api/token/:id */
export async function updateToken(id: number, body: Partial<TokenItem>, options?: { [key: string]: any }) {
  return request<TokenItem>(`/api/token/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 删除 Token DELETE /api/token/:id */
export async function deleteToken(id: number, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/api/token/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

/** 批量导入 Token POST /api/token/import */
export async function importTokens(file: File, options?: { [key: string]: any }) {
  const formData = new FormData();
  formData.append('file', file);
  return request<Record<string, any>>('/api/token/import', {
    method: 'POST',
    data: formData,
    requestType: 'form',
    ...(options || {}),
  });
}

/** 下载导入模板 GET /api/token/template */
export async function downloadTokenTemplate() {
  return request('/api/token/template', {
    method: 'GET',
    responseType: 'blob',
  });
}
