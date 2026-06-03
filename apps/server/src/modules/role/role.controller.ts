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
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('角色管理')
@Controller('system/roles')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@ApiBearerAuth()
export class RoleController {
  constructor(private roleService: RoleService) {}

  @Get()
  @ApiOperation({ summary: '获取角色列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getRoles(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    return this.roleService.findPaginated({ page, pageSize });
  }

  @Post()
  @ApiOperation({ summary: '创建角色' })
  async createRole(@Body() createRoleDto: CreateRoleDto) {
    return this.roleService.create(createRoleDto);
  }

  @Put(':roleId')
  @ApiOperation({ summary: '更新角色' })
  async updateRole(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return this.roleService.update(roleId, updateRoleDto);
  }

  @Delete(':roleId')
  @ApiOperation({ summary: '删除角色' })
  async deleteRole(@Param('roleId', ParseIntPipe) roleId: number) {
    await this.roleService.delete(roleId);
    return true;
  }

  @Get(':roleId/menus')
  @ApiOperation({ summary: '获取角色菜单权限' })
  async getRoleMenus(@Param('roleId', ParseIntPipe) roleId: number) {
    return this.roleService.getRoleMenus(roleId);
  }

  @Put(':roleId/menus')
  @ApiOperation({ summary: '分配角色菜单权限' })
  async assignMenus(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Body() body: { menuIds: number[] },
  ) {
    await this.roleService.assignMenus(roleId, body.menuIds);
    return true;
  }
}
