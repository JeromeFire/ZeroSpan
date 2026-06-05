import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateOrderStatusDto {
  @ApiProperty({ description: '订单状态', enum: [0, 1, 2, 3, 4, 5, 6, 9] })
  @IsInt()
  @IsNotEmpty({ message: '状态不能为空' })
  status: number;

  @ApiPropertyOptional({ description: '源链交易哈希' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  fromTxHash?: string;

  @ApiPropertyOptional({ description: '目标链交易哈希' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  toTxHash?: string;

  @ApiPropertyOptional({ description: '证明哈希' })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  attestationHash?: string;

  @ApiPropertyOptional({ description: '错误信息' })
  @IsString()
  @IsOptional()
  errorMessage?: string;

  @ApiPropertyOptional({ description: 'Gas费用' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  gasFee?: string;
}
