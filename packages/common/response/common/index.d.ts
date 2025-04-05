import type { ErrorResponse, MessageRespons, PaginationResponse, SuccessResponse } from '../../types/api';
export declare const createResponse: (data: SuccessResponse) => {
    status: 201 | 200;
    description: string;
    schema: {
        properties: {
            statusCode: {
                type: string;
                example: 201 | 200;
            };
            message: {
                type: string;
                example: string;
            };
            data: {
                type: string;
                example: any;
            };
        };
    };
};
export declare const createPaginationResponse: (data: PaginationResponse) => {
    status: 201 | 200;
    description: string;
    schema: {
        properties: {
            statusCode: {
                type: string;
                example: 201 | 200;
            };
            message: {
                type: string;
                example: string;
            };
            data: {
                type: string;
                example: any;
            };
            count: {
                type: string;
                example: number;
            };
        };
    };
};
export declare const createMessageResponse: (data: MessageRespons) => {
    status: number;
    description: string;
    schema: {
        properties: {
            statusCode: {
                type: string;
                example: number;
            };
            message: {
                type: string;
                example: string;
            };
        };
    };
};
export declare const createErrorResponse: (data: ErrorResponse) => {
    status: number;
    description: string;
    schema: {
        properties: {
            statusCode: {
                type: string;
                example: number;
            };
            message: {
                type: string;
                example: string;
            };
            error: {
                type: string;
                example: "BAD REQUEST" | "NOT FOUND";
            };
        };
    };
};
export declare const createServerExceptionResponse: () => {
    status: number;
    description: string;
    schema: {
        properties: {
            statusCode: {
                type: string;
                example: number;
            };
            message: {
                type: string;
                example: string;
            };
        };
    };
};
export declare const createUnauthorizedResponse: () => {
    status: number;
    description: string;
    schema: {
        properties: {
            statusCode: {
                type: string;
                example: number;
            };
            message: {
                type: string;
                example: string;
            };
        };
    };
};
