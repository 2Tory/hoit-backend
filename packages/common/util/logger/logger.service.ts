// ** Nest Imports
import { Injectable, ConsoleLogger } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

@Injectable()
export default class LoggerService extends ConsoleLogger {
  constructor(private readonly cls: ClsService) {
    super();
  }

  debug(message: any, ...optionalParams: any[]) {
    this?.cls?.getId()
      ? super.debug(`[${this.cls.getId()}] ${message}`, ...optionalParams)
      : super.debug(`${message}`, ...optionalParams);
  }

  warn(message: any, ...optionalParams: any[]) {
    this?.cls?.getId()
      ? super.warn(`[${this.cls.getId()}] ${message}`, ...optionalParams)
      : super.warn(`${message}`, ...optionalParams);
  }

  log(message: any, ...optionalParams: any[]) {
    this?.cls?.getId()
      ? super.log(`[${this.cls.getId()}] ${message}`, ...optionalParams)
      : super.log(`${message}`, ...optionalParams);
  }

  error(message: any, ...optionalParams: any[]) {
    this?.cls?.getId()
      ? super.error(`[${this.cls.getId()}] ${message}`, ...optionalParams)
      : super.error(`${message}`, ...optionalParams);
  }
}
