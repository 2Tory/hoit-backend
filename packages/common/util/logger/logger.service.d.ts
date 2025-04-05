import { ConsoleLogger } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
export default class LoggerService extends ConsoleLogger {
    private readonly cls;
    constructor(cls: ClsService);
    debug(message: any, ...optionalParams: any[]): void;
    warn(message: any, ...optionalParams: any[]): void;
    log(message: any, ...optionalParams: any[]): void;
    error(message: any, ...optionalParams: any[]): void;
}
