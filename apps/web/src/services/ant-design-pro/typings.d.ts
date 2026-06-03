// @ts-ignore
/* eslint-disable */

declare namespace API {
  type CurrentUser = {
    userid?: string;
    name?: string;
    avatar?: string;
    email?: string;
    phone?: string;
    signature?: string;
    title?: string;
    group?: string;
    tags?: { key?: string; label?: string }[];
    notifyCount?: number;
    unreadCount?: number;
    access?: string;
    permissions?: string[];
  };

  type LoginResult = {
    token?: string;
    expireTime?: number;
  };

  type LoginParams = {
    username?: string;
    password?: string;
    autoLogin?: boolean;
    type?: string;
  };

  type PageParams = {
    current?: number;
    pageSize?: number;
  };

  type ErrorResponse = {
    errorCode: string;
    errorMessage?: string;
    success?: boolean;
    showType?: number;
  };

  // ============ User ============
  type UserItem = {
    userId?: string;
    username?: string;
    nickname?: string;
    email?: string;
    phone?: string;
    avatar?: string;
    status?: number;
    remark?: string;
    loginIp?: string;
    loginTime?: string;
    createTime?: string;
    updateTime?: string;
    roles?: RoleItem[];
  };

  type UserListResult = {
    list?: UserItem[];
    total?: number;
  };

  type CreateUserParams = {
    username: string;
    password: string;
    nickname?: string;
    email?: string;
    phone?: string;
    avatar?: string;
    status?: number;
    remark?: string;
    roleIds?: number[];
  };

  type UpdateUserParams = Partial<CreateUserParams>;

  // ============ Role ============
  type RoleItem = {
    roleId?: number;
    roleName?: string;
    roleKey?: string;
    status?: number;
    remark?: string;
    menuIds?: number[];
    createTime?: string;
  };

  type RoleListResult = {
    list?: RoleItem[];
    total?: number;
  };

  type CreateRoleParams = {
    roleName: string;
    roleKey: string;
    menuIds?: number[];
    remark?: string;
  };

  type UpdateRoleParams = Partial<CreateRoleParams>;

  // ============ Menu ============
  type MenuItem = {
    menuId?: number;
    menuName?: string;
    parentId?: number;
    orderNum?: number;
    path?: string;
    component?: string;
    icon?: string;
    menuType?: 'M' | 'C' | 'F';
    permission?: string;
    status?: number;
    remark?: string;
    children?: MenuItem[];
  };

  type CreateMenuParams = {
    menuName: string;
    parentId?: number;
    orderNum?: number;
    path?: string;
    component?: string;
    icon?: string;
    menuType?: 'M' | 'C' | 'F';
    permission?: string;
    status?: number;
    remark?: string;
  };

  type UpdateMenuParams = Partial<CreateMenuParams>;

  // ============ Notice (保留兼容) ============
  type NoticeIconItemType = 'notification' | 'message' | 'event';

  type NoticeIconItem = {
    id?: string;
    extra?: string;
    key?: string;
    read?: boolean;
    avatar?: string;
    title?: string;
    status?: string;
    datetime?: string;
    description?: string;
    type?: NoticeIconItemType;
  };

  type NoticeIconList = {
    data?: NoticeIconItem[];
    total?: number;
    success?: boolean;
  };
}
