import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponseDto } from '../dto/response.dto';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponseDto<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponseDto<T>> {
    return next.handle().pipe(
      map((data) => {
        // Nếu response đã là ApiResponseDto thì không wrap lại
        if (data instanceof ApiResponseDto) {
          return data;
        }

        // Nếu controller trả về raw data mà không wrap, 
        // thì wrap với message mặc định (fallback)
        return ApiResponseDto.success(data, 'Success');
      }),
    );
  }
} 