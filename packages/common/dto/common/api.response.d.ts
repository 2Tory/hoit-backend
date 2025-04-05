import { HttpStatus } from '@nestjs/common';
export declare class CommonResponse<T> {
    private constructor();
    readonly data?: T;
    readonly statusCode: HttpStatus;
    readonly message: string;
    readonly count?: number;
    static createResponseMessage<T>(payload: {
        readonly statusCode: number;
        readonly message: string;
    }): CommonResponse<T>;
    static createResponse<T>(payload: {
        readonly statusCode: number;
        readonly message: string;
        readonly data: T;
    }): CommonResponse<T>;
}
