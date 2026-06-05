import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BridgeOrder } from './entities/bridge-order.entity';
import { BridgeService } from './bridge.service';
import { QuoteService } from './services/quote.service';
import { BridgeController } from './bridge.controller';
import { ChainModule } from '../chain/chain.module';
import { TokenModule } from '../token/token.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([BridgeOrder]),
    ChainModule,
    TokenModule,
  ],
  controllers: [BridgeController],
  providers: [BridgeService, QuoteService],
  exports: [BridgeService, QuoteService],
})
export class BridgeModule {}
