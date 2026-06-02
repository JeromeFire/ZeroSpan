import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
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
   * 校验用户名密码
   */
  async validateUser(username: string, password: string): Promise<any> {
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

    // 返回时去掉密码
    const { password: _, ...result } = user;
    return result;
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
