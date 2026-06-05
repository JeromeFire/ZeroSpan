import { IsNotEmpty, IsString, IsInt, IsNumber, MaxLength, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({ description: '用户钱包地址' })
  @IsString()
  @IsNotEmpty({ message: '用户钱包地址不能为空' })
  @MaxLength(100)
  userAddress: string;

  @ApiProperty({ description: '接收者地址' })
  @IsString()
  @IsNotEmpty({ message: '接收者地址不能为空' })
  @MaxLength(100)
  recipientAddress: string;

  @ApiProperty({ description: '源链ID' })
  @IsInt()
  @IsNotEmpty({ message: '源链ID不能为空' })
  fromChainId: number;

  @ApiProperty({ description: '目标链ID' })
  @IsInt()
  @IsNotEmpty({ message: '目标链ID不能为空' })
  toChainId: number;

  @ApiProperty({ description: '源代币地址' })
  @IsString()
  @IsNotEmpty({ message: '源代币地址不能为空' })
  @MaxLength(100)
  fromTokenAddress: string;

  @ApiProperty({ description: '目标代币地址' })
  @IsString()
  @IsNotEmpty({ message: '目标代币地址不能为空' })
  @MaxLength(100)
  toTokenAddress: string;

  @ApiProperty({ description: '跨链金额（最小单位）' })
  @IsString()
  @IsNotEmpty({ message: '金额不能为空' })
  amount: string;

  @ApiProperty({ description: '人类可读金额' })
  @IsString()
  @IsNotEmpty({ message: '显示金额不能为空' })
  amountDisplay: string;
}
