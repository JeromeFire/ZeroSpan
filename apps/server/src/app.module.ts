import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { RoleModule } from './modules/role/role.module';
import { MenuModule } from './modules/menu/menu.module';
import { TokenModule } from './modules/token/token.module';
import { ChainModule } from './modules/chain/chain.module';
import { BridgeModule } from './modules/bridge/bridge.module';
import { PublicModule } from './modules/public/public.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { User } from './modules/user/entities/user.entity';
import { Role } from './modules/role/entities/role.entity';
import { Menu } from './modules/menu/entities/menu.entity';
import { Token } from './modules/token/entities/token.entity';
import { Chain } from './modules/chain/entities/chain.entity';
import { BridgeOrder } from './modules/bridge/entities/bridge-order.entity';
import { seed } from './database/seeds/init.seeder';
import { DataSource } from 'typeorm';

@Module({
  imports: [
    // 环境变量配置（全局）
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // TypeORM 数据库配置
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 3306),
        username: configService.get<string>('DB_USERNAME', 'root'),
        password: configService.get<string>('DB_PASSWORD', ''),
        database: configService.get<string>('DB_DATABASE', 'zerospan'),
        entities: [User, Role, Menu, Token, Chain, BridgeOrder],
        synchronize: true, // 开发环境自动同步表结构，生产环境应关闭
        charset: 'utf8mb4',
        logging: process.env.NODE_ENV !== 'production',
      }),
      inject: [ConfigService],
    }),

    // 业务模块
    AuthModule,
    UserModule,
    RoleModule,
    MenuModule,
    TokenModule,
    ChainModule,
    BridgeModule,
    PublicModule,
  ],
  providers: [
    // 全局 JWT 认证守卫（所有接口默认需要认证，@Public() 装饰器跳过）
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {
  constructor(private dataSource: DataSource) { }

  /**
   * 应用启动后自动执行种子数据初始化
   */
  async onModuleInit() {
    try {
      await seed(this.dataSource);
    } catch (error) {
      console.error('种子数据初始化失败:', error.message);
    }
  }
}
