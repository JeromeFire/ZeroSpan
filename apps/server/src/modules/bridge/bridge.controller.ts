import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { BridgeService } from './bridge.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { QueryOrdersDto } from './dto/query-orders.dto';
import { QueryAdminOrdersDto } from './dto/query-admin-orders.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Public } from '../auth/auth.decorator';

@ApiTags('跨链桥订单')
@Controller('bridge')
export class BridgeController {
  constructor(private bridgeService: BridgeService) {}

  @Post('order')
  @Public()
  @ApiOperation({ summary: '创建跨链订单' })
  async createOrder(@Body() createOrderDto: CreateOrderDto) {
    return this.bridgeService.createOrder(createOrderDto);
  }

  @Put('order/:orderNo/status')
  @Public()
  @ApiOperation({ summary: '更新订单状态' })
  @ApiParam({ name: 'orderNo', description: '订单编号' })
  async updateOrderStatus(
    @Param('orderNo') orderNo: string,
    @Body() updateDto: UpdateOrderStatusDto,
  ) {
    return this.bridgeService.updateOrderStatus(orderNo, updateDto);
  }

  @Post('order/:orderNo/event')
  @Public()
  @ApiOperation({ summary: '事件上报' })
  @ApiParam({ name: 'orderNo', description: '订单编号' })
  async handleEvent(
    @Param('orderNo') orderNo: string,
    @Body() body: { event: string; data: Record<string, any> },
  ) {
    return this.bridgeService.handleEvent(orderNo, body.event, body.data);
  }

  @Get('orders')
  @Public()
  @ApiOperation({ summary: '查询订单列表（客户端）' })
  @ApiQuery({ name: 'userAddress', required: true, type: String, description: '用户钱包地址' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: '页码' })
  @ApiQuery({ name: 'pageSize', required: false, type: Number, description: '每页数量' })
  @ApiQuery({ name: 'status', required: false, type: Number, description: '订单状态' })
  async getOrders(
    @Query('userAddress') userAddress: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('status') status?: number,
  ) {
    return this.bridgeService.getOrders({ userAddress, page, pageSize, status });
  }

  @Get('order/:orderNo')
  @Public()
  @ApiOperation({ summary: '查询订单详情' })
  @ApiParam({ name: 'orderNo', description: '订单编号' })
  async getOrder(@Param('orderNo') orderNo: string) {
    return this.bridgeService.getOrder(orderNo);
  }

  @Get('admin/orders')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '管理后台查询订单列表' })
  @ApiQuery({ name: 'userAddress', required: false, type: String, description: '用户钱包地址' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: '页码' })
  @ApiQuery({ name: 'pageSize', required: false, type: Number, description: '每页数量' })
  @ApiQuery({ name: 'status', required: false, type: Number, description: '订单状态' })
  async getAdminOrders(
    @Query('userAddress') userAddress?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('status') status?: number,
  ) {
    return this.bridgeService.getAdminOrders({ userAddress, page, pageSize, status });
  }
}
