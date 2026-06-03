// @ts-ignore
/* eslint-disable */
import { request } from '@umijs/max';

// ==================== Auth ====================

/** 登录 POST /api/login/account */
export async function login(body: API.LoginParams, options?: { [key: string]: any }) {
  return request<API.LoginResult>('/api/login/account', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 退出登录 POST /api/login/outLogin */
export async function outLogin(options?: { [key: string]: any }) {
  return request<Record<string, any>>('/api/login/outLogin', {
    method: 'POST',
    ...(options || {}),
  });
}

/** 获取当前用户 GET /api/currentUser */
export async function currentUser(options?: { [key: string]: any }) {
  return request<API.CurrentUser>('/api/currentUser', {
    method: 'GET',
    ...(options || {}),
  });
}

// ==================== User ====================

/** 获取用户列表 GET /api/system/users */
export async function getUsers(
  params?: { page?: number; pageSize?: number; name?: string; status?: number },
  options?: { [key: string]: any },
) {
  return request<API.UserListResult>('/api/system/users', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

/** 创建用户 POST /api/system/users */
export async function createUser(body: API.CreateUserParams, options?: { [key: string]: any }) {
  return request<API.UserItem>('/api/system/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 更新用户 PUT /api/system/users/:userid */
export async function updateUser(
  userid: string,
  body: API.UpdateUserParams,
  options?: { [key: string]: any },
) {
  return request<API.UserItem>(`/api/system/users/${userid}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 删除用户 DELETE /api/system/users/:userid */
export async function deleteUser(userid: string, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/api/system/users/${userid}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

/** 重置密码 PUT /api/system/users/:userid/password */
export async function resetPassword(
  userid: string,
  body: { newPassword: string },
  options?: { [key: string]: any },
) {
  return request<Record<string, any>>(`/api/system/users/${userid}/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

// ==================== Role ====================

/** 获取角色列表 GET /api/system/roles */
export async function getRoles(
  params?: { page?: number; pageSize?: number },
  options?: { [key: string]: any },
) {
  return request<API.RoleListResult>('/api/system/roles', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

/** 创建角色 POST /api/system/roles */
export async function createRole(body: API.CreateRoleParams, options?: { [key: string]: any }) {
  return request<API.RoleItem>('/api/system/roles', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 更新角色 PUT /api/system/roles/:roleId */
export async function updateRole(
  roleId: number,
  body: API.UpdateRoleParams,
  options?: { [key: string]: any },
) {
  return request<API.RoleItem>(`/api/system/roles/${roleId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 删除角色 DELETE /api/system/roles/:roleId */
export async function deleteRole(roleId: number, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/api/system/roles/${roleId}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

/** 获取角色菜单权限 GET /api/system/roles/:roleId/menus */
export async function getRoleMenus(roleId: number, options?: { [key: string]: any }) {
  return request<API.MenuItem[]>(`/api/system/roles/${roleId}/menus`, {
    method: 'GET',
    ...(options || {}),
  });
}

/** 分配角色菜单 PUT /api/system/roles/:roleId/menus */
export async function assignRoleMenus(
  roleId: number,
  body: { menuIds: number[] },
  options?: { [key: string]: any },
) {
  return request<Record<string, any>>(`/api/system/roles/${roleId}/menus`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

// ==================== Menu ====================

/** 获取当前用户菜单 GET /api/user/menus */
export async function getUserMenus(options?: { [key: string]: any }) {
  return request<API.MenuItem[]>('/api/user/menus', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 获取完整菜单树（管理员） GET /api/system/menus */
export async function getSystemMenus(options?: { [key: string]: any }) {
  return request<API.MenuItem[]>('/api/system/menus', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 创建菜单 POST /api/system/menus */
export async function createMenu(body: API.CreateMenuParams, options?: { [key: string]: any }) {
  return request<API.MenuItem>('/api/system/menus', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 更新菜单 PUT /api/system/menus/:menuId */
export async function updateMenu(
  menuId: number,
  body: API.UpdateMenuParams,
  options?: { [key: string]: any },
) {
  return request<API.MenuItem>(`/api/system/menus/${menuId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  });
}

/** 删除菜单 DELETE /api/system/menus/:menuId */
export async function deleteMenu(menuId: number, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/api/system/menus/${menuId}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

// ==================== 兼容旧 demo 页面（table-list） ====================

/** @deprecated 占位，table-list demo 页面使用 */
export async function rule(params?: any, options?: { [key: string]: any }) {
  return request<{ data: any[]; total: number; success: boolean }>('/api/rule', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

/** @deprecated 占位 */
export async function addRule(options?: { [key: string]: any }) {
  return request('/api/rule', { method: 'POST', ...(options || {}) });
}

/** @deprecated 占位 */
export async function updateRule(options?: { [key: string]: any }) {
  return request('/api/rule', { method: 'POST', data: { method: 'update', ...(options || {}) } });
}

/** @deprecated 占位 */
export async function removeRule(options?: { [key: string]: any }) {
  return request('/api/rule', { method: 'POST', data: { method: 'delete', ...(options || {}) } });
}
