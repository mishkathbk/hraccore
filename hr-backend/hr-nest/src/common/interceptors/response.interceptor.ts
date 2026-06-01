import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';

/**
 * Marker class for paginated service results.
 * The interceptor detects this and builds the paginated response shape.
 *
 * Usage in a service:
 *   return new PaginatedResult(records, totalCount);
 */
export class PaginatedResult<T> {
  constructor(
    public readonly data: T[],
    public readonly totalCount: number,
  ) {}
}

/**
 * ResponseInterceptor — global interceptor that wraps every successful
 * controller response into the standard envelope used across the project:
 *
 * {
 *   status: true,
 *   message: "Success" | <custom via @ResponseMessage()>,
 *   result: <data>,
 *   responseDetails: { totalCount: N }
 * }
 *
 * Paginated responses use PaginatedResult<T> and include the real totalCount.
 */
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, any> {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Read optional custom message from @ResponseMessage() decorator
    const customMessage =
      this.reflector.get<string>(RESPONSE_MESSAGE_KEY, context.getHandler()) ??
      'Success';

    return next.handle().pipe(
      map((value) => {
        // Paginated result — use actual totalCount from the DB
        if (value instanceof PaginatedResult) {
          return {
            status: true,
            message: customMessage,
            result: value.data,
            responseDetails: { totalCount: value.totalCount },
          };
        }

        // Standard result
        return {
          status: true,
          message: customMessage,
          result: value,
          responseDetails: {
            totalCount: Array.isArray(value) ? value.length : value ? 1 : 0,
          },
        };
      }),
    );
  }
}
