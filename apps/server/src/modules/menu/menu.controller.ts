import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('菜单管理')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MenuController {
  constructor(private menuService: MenuService) {}

  @Get('user/menus')
  @ApiOperation({ summary: '获取当前用户可见菜单（动态菜单）' })
  async getUserMenus(@CurrentUser('userId') userId: number) {
    return this.menuService.getMenusByUserId(userId);
  }

  @Get('system/menus')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '获取菜单树' })
  async getMenus() {
    return this.menuService.getMenuTree();
  }

  @Post('system/menus')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '创建菜单' })
  async createMenu(@Body() createMenuDto: CreateMenuDto) {
    return this.menuService.create(createMenuDto);
  }

  @Put('system/menus/:menuId')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '更新菜单' })
  async updateMenu(
    @Param('menuId', ParseIntPipe) menuId: number,
    @Body() updateMenuDto: UpdateMenuDto,
  ) {
    return this.menuService.update(menuId, updateMenuDto);
  }

  @Delete('system/menus/:menuId')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: '删除菜单' })
  async deleteMenu(@Param('menuId', ParseIntPipe) menuId: number) {
    await this.menuService.delete(menuId);
    return true;
  }
}
