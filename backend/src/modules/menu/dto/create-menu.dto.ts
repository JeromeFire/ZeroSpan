import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMenuDto {
  @ApiProperty({ description: '菜单名称', example: '系统管理' })
  @IsString({ message: '菜单名称必须是字符串' })
  @IsNotEmpty({ message: '菜单名称不能为空' })
  menuName: string;

  @ApiPropertyOptional({ description: '父菜单ID', example: 0 })
  @IsOptional()
  @IsInt()
  parentId?: number;

  @ApiPropertyOptional({ description: '排序', example: 1 })
  @IsOptional()
  @IsInt()
  orderNum?: number;

  @ApiPropertyOptional({ description: '路由路径', example: '/system' })
  @IsOptional()
  @IsString()
  path?: string;

  @ApiPropertyOptional({ description: '前端组件路径' })
  @IsOptional()
  @IsString()
  component?: string;

  @ApiPropertyOptional({ description: '图标', example: 'SettingOutlined' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({
    description: '菜单类型(M目录 C菜单 F按钮)',
    example: 'M',
  })
  @IsOptional()
  @IsIn(['M', 'C', 'F'], { message: '菜单类型只能是 M、C 或 F' })
  menuType?: string;

  @ApiPropertyOptional({ description: '权限标识', example: 'system:user:list' })
  @IsOptional()
  @IsString()
  permission?: string;

  @ApiPropertyOptional({ description: '状态(0停用 1正常)', example: 1 })
  @IsOptional()
  @IsInt()
  @IsIn([0, 1])
  status?: number;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}
