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
import { ChainService } from './chain.service';
import { CreateChainDto } from './dto/create-chain.dto';
import { UpdateChainDto } from './dto/update-chain.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Chain管理')
@Controller('chain')
export class ChainController {
  constructor(private chainService: ChainService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取Chain列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'name', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: Number })
  async getChains(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('name') name?: string,
    @Query('status') status?: number,
  ) {
    return this.chainService.findPaginated({ page, pageSize, name, status });
  }

  @Get('all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取所有Chain（不分页）' })
  async getAllChains() {
    return this.chainService.findAll();
  }

  @Get('template')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '下载导入模板' })
  async getTemplate(@Res() res: Response) {
    const template = this.chainService.getTemplate();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=chain-template.json');
    res.json(template);
  }

  @Get(':chainId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取Chain详情' })
  async getChain(@Param('chainId', ParseIntPipe) chainId: number) {
    return this.chainService.findById(chainId);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建Chain' })
  async createChain(@Body() createChainDto: CreateChainDto) {
    return this.chainService.create(createChainDto);
  }

  @Post('import')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '批量导入Chain' })
  async importChains(@Body() chains: CreateChainDto[]) {
    return this.chainService.batchImport(chains);
  }

  @Put(':chainId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新Chain' })
  async updateChain(
    @Param('chainId', ParseIntPipe) chainId: number,
    @Body() updateChainDto: UpdateChainDto,
  ) {
    return this.chainService.update(chainId, updateChainDto);
  }

  @Delete(':chainId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除Chain' })
  async deleteChain(@Param('chainId', ParseIntPipe) chainId: number) {
    await this.chainService.delete(chainId);
    return true;
  }
}
