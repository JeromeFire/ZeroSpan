import { Module } from '@nestjs/common';
import { PublicController } from './public.controller';
import { ChainModule } from '../chain/chain.module';
import { TokenModule } from '../token/token.module';

@Module({
  imports: [ChainModule, TokenModule],
  controllers: [PublicController],
})
export class PublicModule {}
