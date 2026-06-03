import { IsString, IsNotEmpty, MinLength, IsOptional, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiPropertyOptional({ description: '用户名（account 类型必填）', example: 'admin' })
  @IsString({ message: '用户名必须是字符串' })
  @IsOptional()
  username?: string;

  @ApiProperty({ description: '密码', example: '123456' })
  @IsString({ message: '密码必须是字符串' })
  @IsNotEmpty({ message: '密码不能为空' })
  @MinLength(6, { message: '密码长度不能小于6位' })
  password: string;

  @ApiPropertyOptional({
    description: '登录类型：account-账号密码，email-邮箱，phone-手机号',
    enum: ['account', 'email', 'phone'],
    default: 'account',
  })
  @IsOptional()
  @IsIn(['account', 'email', 'phone'], { message: '登录类型不合法' })
  type?: 'account' | 'email' | 'phone';

  @ApiPropertyOptional({ description: '邮箱（email 类型必填）', example: 'admin@example.com' })
  @IsString({ message: '邮箱必须是字符串' })
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ description: '手机号（phone 类型必填）', example: '13800138000' })
  @IsString({ message: '手机号必须是字符串' })
  @IsOptional()
  mobile?: string;

  @ApiPropertyOptional({ description: '是否自动登录（前端使用，后端忽略）', default: true })
  @IsOptional()
  autoLogin?: boolean;
}
