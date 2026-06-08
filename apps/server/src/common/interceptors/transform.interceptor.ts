import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { v4 as uuid } from 'uuid';
import { ApiResponse } from '../interfaces/response.interface';

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const traceId = uuid();
    return next.handle().pipe(
      map((data) => {
        // 如果控制器已手动包装 { code, data, message }，直接透传
        if (data && typeof data === 'object' && 'code' in data && 'data' in data) {
          return {
            success: true,
            data,
            traceId,
          };
        }
        // 否则统一包装为 { code: 200, data: ..., message: 'success' }
        return {
          success: true,
          data: {
            code: 200,
            data,
            message: 'success',
          },
          traceId,
        };
      }),
    );
  }
}
