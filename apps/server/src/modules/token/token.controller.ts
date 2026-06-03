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
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { TokenService } from './token.service';
import { CreateTokenDto } from './dto/create-token.dto';
import { UpdateTokenDto } from './dto/update-token.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Token管理')
@Controller('token')
export class TokenController {
  constructor(private tokenService: TokenService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取Token列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'symbol', required: false, type: String })
  @ApiQuery({ name: 'chainId', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: Number })
  async getTokens(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('symbol') symbol?: string,
    @Query('chainId') chainId?: number,
    @Query('status') status?: number,
  ) {
    return this.tokenService.findPaginated({ page, pageSize, symbol, chainId, status });
  }

  @Get('template')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '下载导入模板' })
  async getTemplate(@Res() res: Response) {
    const template = this.tokenService.getTemplate();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=token-template.json');
    res.json(template);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取Token详情' })
  async getToken(@Param('id', ParseIntPipe) id: number) {
    return this.tokenService.findById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建Token' })
  async createToken(@Body() createTokenDto: CreateTokenDto) {
    return this.tokenService.create(createTokenDto);
  }

  @Post('import')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '批量导入Token' })
  async importTokens(@Body() tokens: CreateTokenDto[]) {
    return this.tokenService.batchImport(tokens);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新Token' })
  async updateToken(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTokenDto: UpdateTokenDto,
  ) {
    return this.tokenService.update(id, updateTokenDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除Token' })
  async deleteToken(@Param('id', ParseIntPipe) id: number) {
    await this.tokenService.delete(id);
    return true;
  }
}
