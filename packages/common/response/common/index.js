"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUnauthorizedResponse = exports.createServerExceptionResponse = exports.createErrorResponse = exports.createMessageResponse = exports.createPaginationResponse = exports.createResponse = void 0;
const createResponse = (data) => {
    return {
        status: data.statusCode,
        description: data.description ? data.description : data.message,
        schema: {
            properties: {
                statusCode: {
                    type: 'number',
                    example: data.statusCode,
                },
                message: {
                    type: 'string',
                    example: data.message,
                },
                data: {
                    type: 'any',
                    example: data.data,
                },
            },
        },
    };
};
exports.createResponse = createResponse;
const createPaginationResponse = (data) => {
    return {
        status: data.statusCode,
        description: data.description ? data.description : data.message,
        schema: {
            properties: {
                statusCode: {
                    type: 'number',
                    example: data.statusCode,
                },
                message: {
                    type: 'string',
                    example: data.message,
                },
                data: {
                    type: 'any',
                    example: data.data,
                },
                count: {
                    type: 'number',
                    example: data.count,
                },
            },
        },
    };
};
exports.createPaginationResponse = createPaginationResponse;
const createMessageResponse = (data) => {
    return {
        status: data.statusCode,
        description: data.description ? data.description : data.message,
        schema: {
            properties: {
                statusCode: {
                    type: 'number',
                    example: data.statusCode,
                },
                message: {
                    type: 'string',
                    example: data.message,
                },
            },
        },
    };
};
exports.createMessageResponse = createMessageResponse;
const createErrorResponse = (data) => {
    return {
        status: data.fakeCode ? data.fakeCode : data.statusCode,
        description: data.description ? data.description : data.message,
        schema: {
            properties: {
                statusCode: {
                    type: 'number',
                    example: data.statusCode,
                },
                message: {
                    type: 'string',
                    example: data.message,
                },
                error: {
                    type: 'string',
                    example: data.error,
                },
            },
        },
    };
};
exports.createErrorResponse = createErrorResponse;
const createServerExceptionResponse = () => {
    return {
        status: 500,
        description: '서버에서 오류가 발생했습니다.',
        schema: {
            properties: {
                statusCode: {
                    type: 'number',
                    example: 500,
                },
                message: {
                    type: 'string',
                    example: 'Internal server error',
                },
            },
        },
    };
};
exports.createServerExceptionResponse = createServerExceptionResponse;
const createUnauthorizedResponse = () => {
    return {
        status: 401,
        description: 'Token이 유효하지 않습니다.',
        schema: {
            properties: {
                statusCode: {
                    type: 'number',
                    example: 401,
                },
                message: {
                    type: 'string',
                    example: 'Unauthorized',
                },
            },
        },
    };
};
exports.createUnauthorizedResponse = createUnauthorizedResponse;
//# sourceMappingURL=index.js.map