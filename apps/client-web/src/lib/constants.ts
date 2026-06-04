/** API 基础地址 */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

/** 项目名称 */
export const PROJECT_NAME = 'ZeroSpan';

/** 支持的链 ID */
export const SUPPORTED_CHAIN_IDS = [1, 42161, 137, 10, 8453] as const;

/** 默认滑点 */
export const DEFAULT_SLIPPAGE = 0.5;
