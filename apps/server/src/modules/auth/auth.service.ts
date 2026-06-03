import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UserService } from '../user/user.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * 校验用户名密码（account 类型）
   */
  async validateUser(username: string, password: string): Promise<any> {
    if (!username) {
      throw new UnauthorizedException('用户名不能为空');
    }
    const user = await this.userService.findByUsernameWithPassword(username);
    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    if (user.status === 0) {
      throw new UnauthorizedException('该用户已被停用');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const { password: _, ...result } = user;
    return result;
  }

  /**
   * 邮箱登录（暂不支持）
   */
  async validateUserByEmail(_email: string, _password: string): Promise<any> {
    throw new UnauthorizedException('邮箱登录暂未开放，敬请期待');
  }

  /**
   * 手机号登录（暂不支持）
   */
  async validateUserByPhone(_mobile: string, _password: string): Promise<any> {
    throw new UnauthorizedException('手机号登录暂未开放，敬请期待');
  }

  /**
   * 登录：签发 JWT
   */
  async login(user: any, loginIp?: string) {
    // 获取用户角色标识
    const roles = user.roles?.map((r: any) => r.roleKey) || [];

    const payload = {
      sub: user.userId,
      username: user.username,
      roles,
    };

    const expiresIn = this.configService.get<number>('JWT_EXPIRES_IN', 7200);

    // 更新最后登录信息
    await this.userService.updateLoginInfo(user.userId, loginIp);

    return {
      token: this.jwtService.sign(payload),
      expireTime: expiresIn,
    };
  }
}
