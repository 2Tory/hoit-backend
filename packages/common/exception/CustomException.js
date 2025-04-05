"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalServerErrorException = exports.BadRequestException = exports.NotFoundException = void 0;
const common_1 = require("@nestjs/common");
class NotFoundException extends common_1.NotFoundException {
    constructor(message) {
        super(message);
    }
}
exports.NotFoundException = NotFoundException;
class BadRequestException extends common_1.BadRequestException {
    constructor(message) {
        super(message);
    }
}
exports.BadRequestException = BadRequestException;
class InternalServerErrorException extends Error {
    constructor(message) {
        super(message);
    }
}
exports.InternalServerErrorException = InternalServerErrorException;
//# sourceMappingURL=CustomException.js.map