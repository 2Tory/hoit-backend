"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommonResponse = void 0;
class CommonResponse {
    constructor(payload) {
        this.data = payload === null || payload === void 0 ? void 0 : payload.data;
        this.statusCode = payload.statusCode;
        this.message = payload.message;
        this.count = payload === null || payload === void 0 ? void 0 : payload.count;
    }
    static createResponseMessage(payload) {
        return new CommonResponse({
            statusCode: payload.statusCode,
            message: payload.message,
        });
    }
    static createResponse(payload) {
        return new CommonResponse({
            data: payload.data,
            statusCode: payload.statusCode,
            message: payload.message,
        });
    }
}
exports.CommonResponse = CommonResponse;
//# sourceMappingURL=api.response.js.map