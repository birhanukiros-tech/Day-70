import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';

export class RestaurantNotFoundError extends Error {
    constructor(public readonly id: number) {
        super(`Restaurant with ID ${id} was not found.`);
        this.name = 'RestaurantNotFoundError';
    }
}

@Catch(RestaurantNotFoundError)
export class DomainErrorFilter implements ExceptionFilter {
    catch(exception: RestaurantNotFoundError, host: ArgumentsHost) {
        const response = host.switchToHttp().getResponse<Response>();

        response.status(404).json({
            statusCode: 404,
            message: exception.message,
        });
    }
}