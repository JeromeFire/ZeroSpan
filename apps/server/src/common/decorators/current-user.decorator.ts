import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * 从 request.user 中提取当前登录用户信息
 * 用法：@CurrentUser() user: User
 * 用法：@CurrentUser('userId') userId: number
 */
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);
