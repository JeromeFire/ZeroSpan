import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // watch 模式重启前先关闭 HTTP 服务与 DB 连接，避免 Windows 下端口占用 (EADDRINUSE)
  app.enableShutdownHooks();

  // 全局路由前缀
  const prefix = process.env.APP_PREFIX || 'api';
  app.setGlobalPrefix(prefix);

  // CORS 配置 - 支持多客户端（管理端:8000, 用户端:8080）
  const corsOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
    : ['http://localhost:8000', 'http://localhost:8080'];

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  // 全局 DTO 校验管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 自动剥离未定义的属性
      forbidNonWhitelisted: true, // 包含未定义属性时抛出错误
      transform: true, // 自动转换类型
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // 全局响应格式转换拦截器
  app.useGlobalInterceptors(new TransformInterceptor());

  // 全局异常过滤器
  app.useGlobalFilters(new HttpExceptionFilter());

  // Swagger 文档配置
  const swaggerConfig = new DocumentBuilder()
    .setTitle('ZeroSpan API')
    .setDescription('ZeroSpan 后端接口文档')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${prefix}/docs`, app, document);

  const port = process.env.APP_PORT || 3000;
  await app.listen(port);

  console.log(`🚀 应用已启动: http://localhost:${port}`);
  console.log(`📄 Swagger 文档: http://localhost:${port}/${prefix}/docs`);

  // 优雅退出：确保端口释放后再退出（解决 watch 模式 EADDRINUSE）
  const gracefulShutdown = async (signal: string) => {
    console.log(`\n收到 ${signal}，正在关闭服务...`);
    await app.close();
    process.exit(0);
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  // Windows 下 nodemon/watch 发送的信号
  process.on('SIGUSR2', () => gracefulShutdown('SIGUSR2'));
}
bootstrap();
