import { IsNotEmpty, IsNumber, IsString, IsOptional, IsArray, ValidateNested, IsInt, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

class CurrencyTagDto {
  @IsString()
  @IsNotEmpty()
  tagName: string;

  @IsString()
  @IsNotEmpty()
  tagLogo: string;
}

export class CreateTokenDto {
  @IsInt()
  @IsNotEmpty({ message: '链ID不能为空' })
  chainId: number;

  @IsString()
  @IsNotEmpty({ message: '链名称不能为空' })
  @MaxLength(100)
  chainName: string;

  @IsString()
  @IsNotEmpty({ message: '代币符号不能为空' })
  @MaxLength(50)
  symbol: string;

  @IsString()
  @IsNotEmpty({ message: '别名不能为空' })
  @MaxLength(50)
  aliasName: string;

  @IsString()
  @IsNotEmpty({ message: '合约地址不能为空' })
  @MaxLength(100)
  address: string;

  @IsInt()
  @IsNotEmpty({ message: '精度不能为空' })
  decimals: number;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  icon?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  onChainName?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CurrencyTagDto)
  @IsOptional()
  currencyTags?: CurrencyTagDto[];

  @IsInt()
  @IsOptional()
  status?: number;
}
