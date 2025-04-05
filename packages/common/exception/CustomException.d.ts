import { BadRequestException as BadRequest, NotFoundException as NotFound } from '@nestjs/common';
export declare class NotFoundException extends NotFound {
    constructor(message: string);
}
export declare class BadRequestException extends BadRequest {
    constructor(message: string);
}
export declare class InternalServerErrorException extends Error {
    constructor(message: string);
}
