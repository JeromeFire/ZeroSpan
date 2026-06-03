import { request } from '@umijs/max';

export interface ChainItem {
  chainId?: number;
  name?: string;
  aliasName?: string;
  netCode?: number;
  icon?: string;
  explorer?: string;
  depositContract?: string;
  cctp1?: string;
  cctp2?: string;
  domain?: string;
  status?: number;
  createTime?: string;
  updateTime?: string;
}

export interface ChainListResult {
  list: ChainItem[];
  total: number;
}

/** 获取 Chain 列表 GET /api/chain */
export async function getChains(
  params?: { page?: number; pageSize?: number; name?: string },
  options?: { [key: string]: any },
) {
  return request<ChainListResult>('/api/chain', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

/** 创建 Chain POST /api/chain */
export async function createChain(body: Partial<ChainItem>, options?: { [key: string]: any }) {
  return request<ChainItem>('/api/chain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 更新 Chain PUT /api/chain/:chainId */
export async function updateChain(chainId: number, body: Partial<ChainItem>, options?: { [key: string]: any }) {
  return request<ChainItem>(`/api/chain/${chainId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 删除 Chain DELETE /api/chain/:chainId */
export async function deleteChain(chainId: number, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/api/chain/${chainId}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

/** 批量导入 Chain POST /api/chain/import */
export async function importChains(file: File, options?: { [key: string]: any }) {
  const formData = new FormData();
  formData.append('file', file);
  return request<Record<string, any>>('/api/chain/import', {
    method: 'POST',
    data: formData,
    requestType: 'form',
    ...(options || {}),
  });
}

/** 下载导入模板 GET /api/chain/template */
export async function downloadChainTemplate() {
  return request('/api/chain/template', {
    method: 'GET',
    responseType: 'blob',
  });
}
