import { Controller, Post, Body, Req, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from './auth.decorator';

@ApiTags('认证模块')
@Controller()
export class AuthController {
  constructor(private authService: AuthService) { }

  @Public()
  @Post('login/account')
  @HttpCode(200)
  @ApiOperation({ summary: '账号密码登录' })
  async login(@Body() loginDto: LoginDto, @Req() req: any) {
    console.log('here', loginDto);
    const user = await this.authService.validateUser(
      loginDto.username,
      loginDto.password,
    );
    const loginIp = req.ip || req.connection?.remoteAddress;
    return this.authService.login(user, loginIp);
  }

  @Post('login/outLogin')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiOperation({ summary: '退出登录' })
  async logout() {
    // JWT 是无状态的，客户端删除 token 即可
    // 如需服务端失效，可引入 Redis 黑名单
    return true;
  }
}
