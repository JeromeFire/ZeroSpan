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
  @ApiOperation({ summary: '登录（支持 account / email / phone 三种方式）' })
  async login(@Body() loginDto: LoginDto, @Req() req: any) {
    const type = loginDto.type || 'account';
    let user: any;

    switch (type) {
      case 'email':
        user = await this.authService.validateUserByEmail(loginDto.email!, loginDto.password);
        break;
      case 'phone':
        user = await this.authService.validateUserByPhone(loginDto.mobile!, loginDto.password);
        break;
      case 'account':
      default:
        user = await this.authService.validateUser(loginDto.username!, loginDto.password);
        break;
    }

    const loginIp = req.ip || req.connection?.remoteAddress;
    return this.authService.login(user, loginIp);
  }

  @Post('login/outLogin')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiOperation({ summary: '退出登录' })
  async logout() {
    return true;
  }
}
