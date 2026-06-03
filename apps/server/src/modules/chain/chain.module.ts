import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Chain } from './entities/chain.entity';
import { ChainService } from './chain.service';
import { ChainController } from './chain.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Chain])],
  controllers: [ChainController],
  providers: [ChainService],
  exports: [ChainService],
})
export class ChainModule {}
