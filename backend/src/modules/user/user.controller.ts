import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('用户管理')
@Controller()
export class UserController {
  constructor(private userService: UserService) {}

  @Get('currentUser')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前登录用户信息' })
  async getCurrentUser(@CurrentUser('userId') userId: number) {
    const user = await this.userService.findById(userId);
    if (!user) {
      return null;
    }

    // 获取角色标识和权限码
    const roles = user.roles || [];
    const access = roles.length > 0 ? roles[0].roleKey : 'guest';
    const permissions = roles.flatMap((r: any) => {
      // 从角色的菜单中提取权限码
      return r.menus
        ?.filter((m: any) => m.permission && m.menuType === 'F')
        .map((m: any) => m.permission) || [];
    });

    return {
      userid: String(user.userId),
      name: user.nickname || user.username,
      avatar: user.avatar,
      email: user.email,
      phone: user.phone,
      signature: '',
      title: '',
      group: '',
      tags: [],
      notifyCount: 0,
      unreadCount: 0,
      access,
      permissions: [...new Set(permissions)],
    };
  }

  @Get('system/users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取用户列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'name', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: Number })
  async getUsers(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('name') name?: string,
    @Query('status') status?: number,
  ) {
    return this.userService.findPaginated({ page, pageSize, name, status });
  }

  @Post('system/users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建用户' })
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Put('system/users/:userid')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新用户' })
  async updateUser(
    @Param('userid', ParseIntPipe) userId: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.userService.update(userId, updateUserDto);
  }

  @Delete('system/users/:userid')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除用户' })
  async deleteUser(@Param('userid', ParseIntPipe) userId: number) {
    await this.userService.delete(userId);
    return true;
  }

  @Put('system/users/:userid/password')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '重置密码' })
  async resetPassword(
    @Param('userid', ParseIntPipe) userId: number,
    @Body() body: { newPassword: string },
  ) {
    await this.userService.resetPassword(userId, body.newPassword);
    return true;
  }
}
