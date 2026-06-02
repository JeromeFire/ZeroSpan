/** 统一响应结构 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  errorCode?: string;
  errorMessage?: string;
  showType?: number;
  traceId?: string;
  host?: string;
}

/** 分页响应数据 */
export interface PaginatedData<T> {
  list: T[];
  total: number;
  current: number;
  pageSize: number;
}

/** showType 枚举 */
export enum ShowType {
  SILENT = 0,
  WARN_MESSAGE = 1,
  ERROR_MESSAGE = 2,
  NOTIFICATION = 3,
  REDIRECT = 9,
}
