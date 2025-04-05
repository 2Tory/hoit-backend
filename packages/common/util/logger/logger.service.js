"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const nestjs_cls_1 = require("nestjs-cls");
let LoggerService = class LoggerService extends common_1.ConsoleLogger {
    constructor(cls) {
        super();
        this.cls = cls;
    }
    debug(message, ...optionalParams) {
        var _a;
        ((_a = this === null || this === void 0 ? void 0 : this.cls) === null || _a === void 0 ? void 0 : _a.getId())
            ? super.debug(`[${this.cls.getId()}] ${message}`, ...optionalParams)
            : super.debug(`${message}`, ...optionalParams);
    }
    warn(message, ...optionalParams) {
        var _a;
        ((_a = this === null || this === void 0 ? void 0 : this.cls) === null || _a === void 0 ? void 0 : _a.getId())
            ? super.warn(`[${this.cls.getId()}] ${message}`, ...optionalParams)
            : super.warn(`${message}`, ...optionalParams);
    }
    log(message, ...optionalParams) {
        var _a;
        ((_a = this === null || this === void 0 ? void 0 : this.cls) === null || _a === void 0 ? void 0 : _a.getId())
            ? super.log(`[${this.cls.getId()}] ${message}`, ...optionalParams)
            : super.log(`${message}`, ...optionalParams);
    }
    error(message, ...optionalParams) {
        var _a;
        ((_a = this === null || this === void 0 ? void 0 : this.cls) === null || _a === void 0 ? void 0 : _a.getId())
            ? super.error(`[${this.cls.getId()}] ${message}`, ...optionalParams)
            : super.error(`${message}`, ...optionalParams);
    }
};
LoggerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_cls_1.ClsService])
], LoggerService);
exports.default = LoggerService;
//# sourceMappingURL=logger.service.js.map