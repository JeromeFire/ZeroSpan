/**
 * @see https://umijs.org/docs/max/access#access
 *
 * 权限数据来源：后端 GET /api/currentUser 返回的 permissions 字段
 * 示例：["system:user:query", "system:user:add", "system:role:edit", ...]
 *
 * 页面中使用：
 *   const access = useAccess();
 *   if (access.canAdmin) { ... }
 *   if (access.permissions.includes('system:user:add')) { ... }
 */
export default function access(
  initialState: { currentUser?: API.CurrentUser } | undefined,
) {
  const { currentUser } = initialState ?? {};
  return {
    canAdmin: currentUser?.access === 'admin',
    permissions: currentUser?.permissions || [],
  };
}
