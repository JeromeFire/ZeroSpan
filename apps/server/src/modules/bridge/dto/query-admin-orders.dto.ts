import { IsOptional, IsString, IsInt, Min, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryAdminOrdersDto {
  @ApiPropertyOptional({ description: '用户钱包地址' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  userAddress?: string;

  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsInt()
  @IsOptional()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 10 })
  @IsInt()
  @IsOptional()
  @Min(1)
  pageSize?: number = 10;

  @ApiPropertyOptional({ description: '订单状态', enum: [0, 1, 2, 3, 4, 5, 6, 9] })
  @IsInt()
  @IsOptional()
  status?: number;
}
