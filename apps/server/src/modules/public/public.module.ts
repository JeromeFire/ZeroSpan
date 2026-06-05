import { Module } from '@nestjs/common';
import { PublicController } from './public.controller';
import { ChainModule } from '../chain/chain.module';
import { TokenModule } from '../token/token.module';
import { BridgeModule } from '../bridge/bridge.module';

@Module({
  imports: [ChainModule, TokenModule, BridgeModule],
  controllers: [PublicController],
})
export class PublicModule {}
