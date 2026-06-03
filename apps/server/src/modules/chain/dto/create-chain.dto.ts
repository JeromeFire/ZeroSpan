import { IsNotEmpty, IsNumber, IsString, IsOptional, IsInt, MaxLength } from 'class-validator';

export class CreateChainDto {
  @IsInt()
  @IsNotEmpty({ message: '链ID不能为空' })
  chainId: number;

  @IsInt()
  @IsNotEmpty({ message: '网络编码不能为空' })
  netCode: number;

  @IsString()
  @IsNotEmpty({ message: '链全名不能为空' })
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty({ message: '别名不能为空' })
  @MaxLength(50)
  aliasName: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  icon?: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  explorer?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  depositContract?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  cctp1?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  cctp2?: string;

  @IsInt()
  @IsOptional()
  domain?: number;

  @IsInt()
  @IsOptional()
  status?: number;
}
