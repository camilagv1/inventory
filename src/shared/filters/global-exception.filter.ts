import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';
import { DomainException } from '../exceptions/domain.exception';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private static readonly FORBIDDEN_MESSAGE =
    'You do not have permission to perform this action.';

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const payload = this.toPayload(exception);

    response.status(payload.statusCode).json(payload);
  }

  private toPayload(exception: unknown): {
    data: null;
    message: string | string[];
    statusCode: number;
  } {
    if (exception instanceof DomainException) {
      return {
        data: null,
        message: exception.message,
        statusCode: exception.statusCode,
      };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        return {
          data: null,
          message: 'A unique field already exists.',
          statusCode: HttpStatus.CONFLICT,
        };
      }

      if (exception.code === 'P2025') {
        return {
          data: null,
          message: 'Resource not found.',
          statusCode: HttpStatus.NOT_FOUND,
        };
      }

      if (exception.code === 'P2003') {
        return {
          data: null,
          message: 'Invalid related resource reference.',
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        };
      }

      return {
        data: null,
        message: 'Database request failed.',
        statusCode: HttpStatus.BAD_REQUEST,
      };
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null &&
        'message' in exceptionResponse
      ) {
        const message = (exceptionResponse as { message: string | string[] })
          .message;

        return {
          data: null,
          message: this.normalizeHttpMessage(statusCode, message),
          statusCode,
        };
      }

      return {
        data: null,
        message: this.normalizeHttpMessage(statusCode, exception.message),
        statusCode,
      };
    }

    if (exception instanceof Error) {
      return {
        data: null,
        message: exception.message,
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      };
    }

    return {
      data: null,
      message: 'Internal server error',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
    };
  }

  private normalizeHttpMessage(
    statusCode: number,
    message: string | string[],
  ): string | string[] {
    if (statusCode !== 403) {
      return message;
    }

    if (Array.isArray(message)) {
      return message.map((item) =>
        item === 'Forbidden resource'
          ? GlobalExceptionFilter.FORBIDDEN_MESSAGE
          : item,
      );
    }

    return message === 'Forbidden resource'
      ? GlobalExceptionFilter.FORBIDDEN_MESSAGE
      : message;
  }
}
