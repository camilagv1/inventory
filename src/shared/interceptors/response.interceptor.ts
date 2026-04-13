import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import { Observable, map } from 'rxjs';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';

type StandardResponse<T> = {
  data: T | null;
  message: string;
  statusCode: number;
};

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  StandardResponse<T>
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<StandardResponse<T>> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    return next.handle().pipe(
      map((data) => ({
        data: data ?? null,
        message:
          this.reflector.getAllAndOverride<string>(RESPONSE_MESSAGE_KEY, [
            context.getHandler(),
            context.getClass(),
          ]) ?? this.getDefaultMessage(request.method, response.statusCode),
        statusCode: response.statusCode,
      })),
    );
  }

  private getDefaultMessage(method: string, statusCode: number): string {
    if (statusCode === 201) return 'Resource created successfully';

    switch (method.toUpperCase()) {
      case 'GET':
        return 'Request completed successfully';
      case 'POST':
        return 'Operation completed successfully';
      case 'PATCH':
      case 'PUT':
        return 'Resource updated successfully';
      case 'DELETE':
        return 'Resource deleted successfully';
      default:
        return 'Request completed successfully';
    }
  }
}
